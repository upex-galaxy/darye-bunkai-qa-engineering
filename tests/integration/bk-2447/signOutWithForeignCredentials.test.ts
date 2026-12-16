import type { MintedPat } from '@api/TokensApi';
import type { AgedPat, SignOutSession } from '@steps/SignOutSteps';

import { SupabaseApi } from '@api/SupabaseApi';
import { invalidBearerVariants, patPayload } from '@data/BK-2447';
import { SignOutSteps } from '@steps/SignOutSteps';
import { expect, test } from '@TestFixture';

test.describe.serial('BK-2447: sign-out refuses every credential that is not a live cookie session', () => {
  let steps: SignOutSteps;
  let so3: SignOutSession;
  let patA: MintedPat;
  let patB: MintedPat;
  let revoked: MintedPat & { revokedAt: string };
  let aged: AgedPat;

  const activeIds = async (): Promise<string[]> => (await so3.api.tokens.activeTokens()).map(token => token.id).sort();

  const expectSessionAlive = async (): Promise<void> => {
    const [me] = await so3.api.auth.getMe();
    expect(me.status(), 'the cookie session is still alive').toBe(200);
  };

  test.beforeAll(async ({ playwright }) => {
    steps = new SignOutSteps(playwright);
    so3 = await steps.savedSession(3);
    [patA, patB] = await steps.mintPats(so3.api, [
      patPayload('refusal-a'),
      patPayload('refusal-b', { scopes: ['run:execute'] }),
    ]);
    revoked = await steps.revokedPat(so3.api, 'refusal-r');
    aged = await steps.agedPat(so3.api);
  });

  test.afterAll(async () => {
    const [me] = await so3.api.auth.getMe();
    if (me.status() === 200) {
      await steps.keepOnlyActive(so3.api, (await so3.api.tokens.activeTokens())
        .map(token => token.id)
        .filter(id => id !== patA.id && id !== patB.id));
    }
    await steps.dispose();
  });

  test('BK-2613: should answer 403 and change nothing when a Bearer PAT calls the route given an active PAT and no cookie', async () => {
    const before = await activeIds();
    const bearerOnly = await steps.bare();
    expect(await bearerOnly.tokens.listStatus(patA.token), 'the PAT authenticates before the call').toBe(200);

    await bearerOnly.auth.refuseSignOutWithBearerPat(patA.token);

    expect(await activeIds()).toEqual(before);
    await expectSessionAlive();
  });

  test('BK-2615: should answer 403 and keep the session when a valid cookie arrives with a valid Bearer PAT given S1 and pat-wsA', async () => {
    const before = await activeIds();

    await so3.api.auth.refuseSignOutWithCookieAndValidPat(patB.token);

    expect(await so3.api.tokens.listStatus()).toBe(200);
    expect((await so3.api.tokens.tokenById(patB.id))?.revoked_at).toBeNull();
    expect(await activeIds()).toEqual(before);
  });

  test('BK-2616: should answer 401 and keep the session when a valid cookie arrives with a revoked or malformed Bearer given S1', async () => {
    const before = await activeIds();

    for (const variant of invalidBearerVariants(revoked.token)) {
      await test.step(variant.label, async () => {
        await so3.api.auth.refuseSignOutWithInvalidBearer(variant);

        await expectSessionAlive();
        expect(await activeIds()).toEqual(before);
        expect((await so3.api.tokens.tokenById(revoked.id))?.revoked_at).toBe(revoked.revokedAt);
      });
    }
  });

  test('BK-2617: should answer 401 and keep the session when a valid cookie arrives with an expired Bearer PAT given S1 and an expired PAT', async () => {
    // eslint-disable-next-line playwright/no-skipped-test -- time-gated: only time creates an expired-not-revoked PAT (automation-plan D5)
    test.skip(!aged.matured, `aged PAT ${aged.id} is still active; it expires at ${aged.expiresAt}`);
    const before = await activeIds();

    await so3.api.auth.refuseSignOutWithExpiredPat(aged.token);

    await expectSessionAlive();
    expect(await activeIds()).toEqual(before);
    expect((await so3.api.tokens.tokenById(aged.id))?.revoked_at).toBeNull();
  });

  test('BK-2618: should answer 401 when a Supabase access token is sent as Bearer given S1', async () => {
    await expectSessionAlive();
    const jwt = SupabaseApi.accessTokenFromStorageState(await so3.request.storageState());
    expect(jwt, 'the session cookie carries a Supabase access token').not.toBeNull();
    expect(SupabaseApi.jwtExpiresAt(jwt ?? ''), 'the access token is not expired').toBeGreaterThan(Date.now());

    await so3.api.auth.refuseSignOutWithSupabaseJwt(jwt ?? '');

    await expectSessionAlive();
  });

  test('BK-2619: should answer 401 unauthorized with no credentials', async () => {
    const anonymous = await steps.bare();

    await anonymous.auth.refuseSignOutWithoutCredentials();
  });
});
