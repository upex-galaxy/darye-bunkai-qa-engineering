import type { MintedPat } from '@api/TokensApi';
import type { SignOutSession } from '@steps/SignOutSteps';

import { SupabaseApi } from '@api/SupabaseApi';
import { TokensApi } from '@api/TokensApi';
import { dataApiTamperAttempts, patName, patPayload } from '@data/BK-2447';
import { SignOutSteps } from '@steps/SignOutSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2447: the data API keeps a PAT owner from undoing or widening a PAT (BK-2588 retest)', () => {
  test('BK-2639: should refuse a token owner\'s data-API write that clears revoked_at, clears expires_at or adds workspace:admin to scopes given only their own session JWT', async ({ playwright }) => {
    const steps = new SignOutSteps(playwright);
    let so3: SignOutSession | undefined;
    let active: MintedPat | undefined;
    try {
      so3 = await steps.savedSession(3);
      [active] = await steps.mintPats(so3.api, [patPayload('tamper-a', { expires_in_days: 30 })]);
      const activeId = active?.id ?? '';
      const revoked = await steps.revokedPat(so3.api, 'tamper-r');
      const [, before] = await so3.api.tokens.listTokens();
      const activeBefore = before.tokens.find(token => token.id === activeId);
      expect(activeBefore, 'the minted PAT is listed').toBeDefined();
      expect(activeBefore?.expires_at, 'the target PAT has an expiry to clear').not.toBeNull();

      await so3.api.auth.getMe();
      const jwt = SupabaseApi.accessTokenFromStorageState(await so3.request.storageState()) ?? '';
      expect(SupabaseApi.jwtExpiresAt(jwt), 'the owner session JWT is live').toBeGreaterThan(Date.now());
      const supabase = so3.api.supabase;
      await supabase.connect();
      supabase.setAuthToken(jwt);

      const results = await supabase.refuseOwnerTokenTampering(
        dataApiTamperAttempts({ userId: so3.userId, revokedId: revoked.id, activeId }),
      );
      await test.info().attach('data-api-statuses', {
        body: JSON.stringify(results.map(([response, body, attempt]) => ({
          attempt: attempt.label,
          status: response.status(),
          rows: Array.isArray(body) ? body.length : null,
        })), null, 2),
        contentType: 'application/json',
      });

      const [, after] = await so3.api.tokens.listTokens();
      expect(after.tokens.map(token => token.id).sort()).toEqual(before.tokens.map(token => token.id).sort());
      expect(after.tokens.find(token => token.name === patName('tamper-insert'))).toBeUndefined();
      expect(after.tokens.find(token => token.id === revoked.id)?.revoked_at).toBe(revoked.revokedAt);
      const activeAfter = after.tokens.find(token => token.id === activeId);
      expect(activeAfter?.revoked_at).toBeNull();
      expect(activeAfter?.expires_at).toBe(activeBefore?.expires_at);
      expect(activeAfter?.scopes).toEqual(activeBefore?.scopes);
      expect(activeAfter?.workspace_id).toBe(activeBefore?.workspace_id);

      await supabase.revokeOwnTokenThroughDataApi(activeId, '2999-01-01T00:00:00.000Z');

      await supabase.refuseOwnerTokenTampering([
        { label: 'clear revoked_at after an own revocation', method: 'PATCH', params: { id: `eq.${activeId}` }, body: { revoked_at: null } },
      ]);
      expect((await so3.api.tokens.tokenById(activeId))?.revoked_at).not.toBeNull();
    }
    finally {
      try {
        const [me] = so3 === undefined ? [undefined] : await so3.api.auth.getMe();
        const row = so3 !== undefined && active !== undefined && me?.status() === 200 ? await so3.api.tokens.tokenById(active.id) : undefined;
        if (so3 !== undefined && row !== undefined && TokensApi.isActive(row)) {
          await so3.api.tokens.revokeToken(row.id);
        }
      }
      finally {
        await steps.dispose();
      }
    }
  });
});
