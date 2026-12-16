import type { SupabaseApi } from '@api/SupabaseApi';
import type { MintedPat } from '@api/TokensApi';

import type { SignOutSession, StorageState } from '@steps/SignOutSteps';
import { trioPayloads } from '@data/BK-2447';
import { SignOutSteps } from '@steps/SignOutSteps';
import { expect, test } from '@TestFixture';

test.describe.serial('BK-2447: the default sign-out ends only this session and keeps every PAT', () => {
  let steps: SignOutSteps;
  let s1: SignOutSession;
  let trio: MintedPat[];
  let s1Copy: StorageState;
  let supabase: SupabaseApi;

  test.beforeAll(async ({ playwright }) => {
    steps = new SignOutSteps(playwright);
    s1 = await steps.freshSession(1, 'default');
    trio = await steps.mintPats(s1.api, trioPayloads('default'));
    s1Copy = await s1.request.storageState();
    supabase = s1.api.supabase;
    await supabase.connect();
  });

  test.afterAll(async () => {
    await steps.dispose();
  });

  test('BK-2595: should end my session, answer 200 {"revoked_pats": 0} and keep every PAT usable when the body is empty given S1 and 3 active PATs', async () => {
    await s1.api.auth.signOutKeepingPats('');

    const [oldSession] = await (await steps.replay(s1Copy)).auth.getMe();
    expect(oldSession.status(), 'S1 is ended server-side').toBe(401);

    const probe = await steps.bare();
    for (const pat of trio) {
      expect(await probe.tokens.listStatus(pat.token), 'each PAT still authenticates').toBe(200);
    }
    const reader = await steps.bare();
    reader.setAuthToken(trio[0]?.token ?? '');
    const [, list] = await reader.tokens.listTokens();
    for (const pat of trio) {
      expect(list.tokens.find(token => token.id === pat.id)?.revoked_at, 'revoked_at stays null').toBeNull();
    }
  });

  test('BK-2600: should answer 401 on every later Bunkai call with the old S1 cookie after a default sign-out given a saved copy of the cookie', async () => {
    const oldCookie = await steps.replay(s1Copy);

    await oldCookie.auth.refuseEndedSessionOnLaterCalls();
  });

  test('BK-2601: should refuse a refresh with the old refresh token after a default sign-out given the refresh token saved before the call', async () => {
    await supabase.refuseRefreshAfterDefaultSignOut(s1.signin?.session.refresh_token ?? '');
  });
});
