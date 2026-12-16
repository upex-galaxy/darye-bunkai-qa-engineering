import { SupabaseApi } from '@api/SupabaseApi';
import { dataApiTamperAttempts, patName, patPayload } from '@data/BK-2447';
import { SignOutSteps } from '@steps/SignOutSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2447: the data API keeps a PAT owner from undoing or widening a PAT (BK-2588 retest)', () => {
  test('BK-2639: should refuse a token owner\'s data-API write that clears revoked_at, clears expires_at or adds workspace:admin to scopes given only their own session JWT', async ({ playwright }) => {
    const steps = new SignOutSteps(playwright);
    try {
      const so3 = await steps.savedSession(3);
      const [active] = await steps.mintPats(so3.api, [patPayload('tamper-a', { expires_in_days: 30 })]);
      const revoked = await steps.revokedPat(so3.api, 'tamper-r');
      const [, before] = await so3.api.tokens.listTokens();
      const activeBefore = before.tokens.find(token => token.id === active.id);
      expect(activeBefore?.expires_at).not.toBeNull();

      await so3.api.auth.getMe();
      const jwt = SupabaseApi.accessTokenFromStorageState(await so3.request.storageState()) ?? '';
      expect(SupabaseApi.jwtExpiresAt(jwt), 'the owner session JWT is live').toBeGreaterThan(Date.now());
      const supabase = so3.api.supabase;
      await supabase.connect();
      supabase.setAuthToken(jwt);

      await supabase.refuseOwnerTokenTampering(
        dataApiTamperAttempts({ userId: so3.userId, revokedId: revoked.id, activeId: active.id }),
      );

      const [, after] = await so3.api.tokens.listTokens();
      expect(after.tokens.map(token => token.id).sort()).toEqual(before.tokens.map(token => token.id).sort());
      expect(after.tokens.find(token => token.name === patName('tamper-insert'))).toBeUndefined();
      expect(after.tokens.find(token => token.id === revoked.id)?.revoked_at).toBe(revoked.revokedAt);
      const activeAfter = after.tokens.find(token => token.id === active.id);
      expect(activeAfter?.revoked_at).toBeNull();
      expect(activeAfter?.expires_at).toBe(activeBefore?.expires_at);
      expect(activeAfter?.scopes).toEqual(activeBefore?.scopes);
      expect(activeAfter?.workspace_id).toBe(activeBefore?.workspace_id);

      const farFuture = '2999-01-01T00:00:00.000Z';
      const [guard, rows] = await supabase.revokeOwnTokenThroughDataApi(active.id, farFuture);
      expect(guard.status(), 'revoking an own PAT is the one write the policy allows').toBe(200);
      expect(rows).toHaveLength(1);
      expect(Math.abs(Date.parse(rows[0]?.revoked_at ?? farFuture) - Date.now()), 'revoked_at is stamped with the database time').toBeLessThan(5 * 60_000);

      await supabase.refuseOwnerTokenTampering([
        { label: 'clear revoked_at after an own revocation', method: 'PATCH', params: { id: `eq.${active.id}` }, body: { revoked_at: null } },
      ]);
      expect((await so3.api.tokens.tokenById(active.id))?.revoked_at).not.toBeNull();
    }
    finally {
      await steps.dispose();
    }
  });
});
