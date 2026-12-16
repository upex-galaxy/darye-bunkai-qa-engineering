import type { ListTokensResponse, MintedPat } from '@api/TokensApi';
import type { FreshSession, SignOutSession, StorageState } from '@steps/SignOutSteps';

import { REFUSED_REFRESH_CODES } from '@api/SupabaseApi';
import { patPayload, trioPayloads } from '@data/BK-2447';
import { SignOutSteps } from '@steps/SignOutSteps';
import { expect, test } from '@TestFixture';

const sortedIds = (pats: { id: string }[]): string[] => pats.map(pat => pat.id).sort();

const rowOf = (list: ListTokensResponse, id: string) => list.tokens.find(token => token.id === id);

test.describe.serial('BK-2447: the revoking sign-out revokes only the caller PATs and ends the session', () => {
  let steps: SignOutSteps;
  let u1: FreshSession;
  let u1Copy: StorageState;
  let trio: MintedPat[];
  let workspaceIds: string[];
  let control: SignOutSession;
  let u2Pats: MintedPat[];
  let u2Before: ListTokensResponse;
  let post: FreshSession | undefined;

  test.beforeAll(async ({ playwright }) => {
    steps = new SignOutSteps(playwright);
    u1 = await steps.freshSession(2, 'tc8');
    workspaceIds = await steps.sandboxWorkspaces(u1.api, 2);
    trio = await steps.mintPats(u1.api, [
      patPayload('tc8-unscoped'),
      patPayload('tc8-wsA', { scopes: ['run:execute'], workspace_id: workspaceIds[0] }),
      patPayload('tc8-wsB', { scopes: ['atc:write'], workspace_id: workspaceIds[1] }),
    ]);
    await steps.keepOnlyActive(u1.api, trio.map(pat => pat.id));
    control = await steps.savedSession(3);
    u2Pats = await steps.mintPats(control.api, [patPayload('tc13-u2-1'), patPayload('tc13-u2-2', { scopes: ['atc:write'] })]);
    [, u2Before] = await control.api.tokens.listTokens();
    u1Copy = await u1.request.storageState();
  });

  test.afterAll(async () => {
    const [u1Me] = await u1.api.auth.getMe();
    const cleaner = post ?? (u1Me.status() === 200 ? u1 : undefined);
    for (const workspaceId of cleaner === undefined ? [] : workspaceIds) {
      await cleaner?.api.workspaces.softDeleteWorkspace(workspaceId);
    }
    const [me] = await control.api.auth.getMe();
    if (me.status() === 200) {
      const u2Ids = u2Pats.map(pat => pat.id);
      await steps.keepOnlyActive(control.api, (await control.api.tokens.activeTokens())
        .map(token => token.id)
        .filter(id => !u2Ids.includes(id)));
    }
    await steps.dispose();
  });

  test('BK-2602: should revoke every active PAT, report the count and end the session when revoke_pats is true given S1 and 3 active PATs', async () => {
    expect(sortedIds(await u1.api.tokens.activeTokens()), 'exactly the trio is active').toEqual(sortedIds(trio));
    const probe = await steps.bare();
    for (const pat of trio) {
      expect(await probe.tokens.listStatus(pat.token), 'each PAT authenticates before the call').toBe(200);
    }
    const [, before] = await u1.api.tokens.listTokens();

    await u1.api.auth.signOutRevokingEveryActivePat(3);

    const [oldSession] = await (await steps.replay(u1Copy)).auth.getMe();
    expect(oldSession.status(), 'S1 is ended').toBe(401);
    post = await steps.freshSession(2, 'tc8-post');
    const [, after] = await post.api.tokens.listTokens();
    for (const pat of trio) {
      expect(rowOf(after, pat.id)?.revoked_at, 'trio PAT revoked').not.toBeNull();
    }
    for (const row of before.tokens.filter(token => !trio.some(pat => pat.id === token.id))) {
      expect(rowOf(after, row.id), `row ${row.id} is not deleted`).toBeDefined();
      expect(rowOf(after, row.id)?.revoked_at, `row ${row.id} keeps its revoked_at`).toBe(row.revoked_at);
    }
  });

  test('BK-2609: should answer 401 with every revoked PAT on PAT routes after a revoking sign-out given 3 revoked PATs', async () => {
    const bearerOnly = await steps.bare();

    await bearerOnly.auth.refuseRevokedPatsOnPatRoutes(trio.map(pat => pat.token));
  });

  test('BK-2607: should leave another user\'s PATs active and authenticating when revoke_pats is true given U2 with 2 active PATs', async () => {
    const bearerOnly = await steps.bare();
    expect(await bearerOnly.tokens.listStatus(trio[0]?.token), 'U1 revoking sign-out happened in this run').toBe(401);

    await bearerOnly.tokens.authenticateWithOtherUserPats(u2Pats);

    const [me] = await control.api.auth.getMe();
    expect(me.status(), 'the other user session is untouched').toBe(200);
    const [, u2After] = await control.api.tokens.listTokens();
    for (const row of u2Before.tokens) {
      expect(rowOf(u2After, row.id)?.revoked_at, `U2 row ${row.id} keeps its revoked_at`).toBe(row.revoked_at);
    }
  });
});

test.describe.serial('BK-2447: revoking sign-out counts and sessions', () => {
  test('BK-2605: should answer 200 {"revoked_pats": 0} and still end the session when revoke_pats is true given no active PAT', async ({ playwright }) => {
    const steps = new SignOutSteps(playwright);
    try {
      const session = await steps.freshSession(1, 'tc11');
      await steps.keepOnlyActive(session.api, []);
      expect(await session.api.tokens.activeTokens(), 'no active PAT before the call').toHaveLength(0);
      const copy = await session.request.storageState();

      await session.api.auth.signOutRevokingWithNoActivePat();

      const [oldSession] = await (await steps.replay(copy)).auth.getMe();
      expect(oldSession.status(), 'the session is ended').toBe(401);
    }
    finally {
      await steps.dispose();
    }
  });

  for (const total of [1, 25]) {
    test(`BK-2610: should revoke exactly the active PATs and report the same count when revoke_pats is true given ${total} active PATs`, async ({ playwright }) => {
      test.slow(total > 1, `${total} PAT mints and ${total * 2} Bearer probes against staging`);
      const steps = new SignOutSteps(playwright);
      try {
        const session = await steps.freshSession(1, `tc16-${total}`);
        const sessionPat: MintedPat = { id: session.signin.pat.id, token: session.signin.pat.token };
        const extra = await steps.mintPats(
          session.api,
          Array.from({ length: total - 1 }, (_, index) => patPayload(`tc16-${total}-${index + 1}`)),
        );
        const pats = [sessionPat, ...extra];
        await steps.keepOnlyActive(session.api, pats.map(pat => pat.id));
        expect(sortedIds(await session.api.tokens.activeTokens()), `exactly ${total} active PATs`).toEqual(sortedIds(pats));
        expect(pats).toHaveLength(total);
        const probe = await steps.bare();
        expect(await Promise.all(pats.map(async pat => probe.tokens.listStatus(pat.token))), 'each PAT authenticates before the call').toEqual(pats.map(() => 200));
        const copy = await session.request.storageState();

        await session.api.auth.signOutRevokingExactCount(total);

        expect(await Promise.all(pats.map(async pat => probe.tokens.listStatus(pat.token))), 'each counted PAT is revoked').toEqual(pats.map(() => 401));
        const [oldSession] = await (await steps.replay(copy)).auth.getMe();
        expect(oldSession.status(), 'the session is ended').toBe(401);
      }
      finally {
        await steps.dispose();
      }
    });
  }

  test('BK-2608: should end every session of the person on every device and refuse the old refresh token when revoke_pats is true given sessions S1 and S1b', async ({ playwright }) => {
    const steps = new SignOutSteps(playwright);
    try {
      const s1 = await steps.freshSession(2, 'tc14-s1');
      const s1b = await steps.freshSession(2, 'tc14-s1b');
      const trio = await steps.mintPats(s1.api, trioPayloads('tc14'));
      await steps.keepOnlyActive(s1.api, trio.map(pat => pat.id));
      expect(await s1b.api.tokens.listStatus(), 'S1b is alive before the call').toBe(200);
      const s1Copy = await s1.request.storageState();
      await s1b.api.supabase.connect();

      await s1.api.auth.signOutRevokingEndsEverySession(3);

      const [s1Me] = await (await steps.replay(s1Copy)).auth.getMe();
      expect(s1Me.status(), 'S1 is ended').toBe(401);
      expect(await s1b.api.tokens.listStatus(), 'S1b is ended too').toBe(401);
      const [refresh, refreshBody] = await s1b.api.supabase.refreshSession(s1b.signin.session.refresh_token);
      expect(refresh.status(), 'the S1b refresh token is refused').toBeGreaterThanOrEqual(400);
      expect(refresh.status()).toBeLessThan(500);
      expect(refreshBody.access_token).toBeUndefined();
      expect(REFUSED_REFRESH_CODES, `refusal reason ${refreshBody.error_code}`).toContain(refreshBody.error_code);
    }
    finally {
      await steps.dispose();
    }
  });

  test('BK-2604: should revoke only the active PATs and not count the expired and already-revoked ones when revoke_pats is true given 3 active, 1 expired and 1 revoked PAT', async ({ playwright }) => {
    const steps = new SignOutSteps(playwright);
    try {
      const so3 = await steps.savedSession(3);
      const aged = await steps.agedPat(so3.api);
      // eslint-disable-next-line playwright/no-skipped-test -- time-gated: only time creates an expired-not-revoked PAT (automation-plan D5)
      test.skip(!aged.matured, `aged PAT ${aged.id} is still active; it expires at ${aged.expiresAt}`);
      const trio = await steps.mintPats(so3.api, trioPayloads('tc10'));
      const revoked = await steps.revokedPat(so3.api, 'tc10-r');
      await steps.keepOnlyActive(so3.api, trio.map(pat => pat.id));
      expect(sortedIds(await so3.api.tokens.activeTokens())).toEqual(sortedIds(trio));
      const copy = await so3.request.storageState();

      await so3.api.auth.signOutRevokingSkipsInactivePats(3);

      const [oldSession] = await (await steps.replay(copy)).auth.getMe();
      expect(oldSession.status(), 'the session is ended').toBe(401);
      const postState = await steps.freshSession(3, 'tc10-post');
      await steps.saveSession(postState, 3);
      for (const pat of trio) {
        expect((await postState.api.tokens.tokenById(pat.id))?.revoked_at, 'active PAT revoked').not.toBeNull();
      }
      const agedAfter = await postState.api.tokens.tokenById(aged.id);
      expect(agedAfter?.revoked_at, 'the expired PAT is skipped').toBeNull();
      expect(Date.parse(agedAfter?.expires_at ?? '')).toBeLessThan(Date.now());
      expect((await postState.api.tokens.tokenById(revoked.id))?.revoked_at, 'the revoked PAT keeps its timestamp').toBe(revoked.revokedAt);
    }
    finally {
      await steps.dispose();
    }
  });
});
