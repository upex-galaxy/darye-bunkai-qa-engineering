import type { MembershipRow } from '@api/SupabaseApi';
import type { RoleChangeWorld } from '@steps/RoleChangeSteps';

import { SupabaseApi } from '@api/SupabaseApi';
import { RoleChangeSteps } from '@steps/RoleChangeSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2542: change a teammate role, refusals', { tag: ['@regression'] }, () => {
  let steps: RoleChangeSteps;
  let world: RoleChangeWorld;

  test.beforeEach(async ({ asRole }) => {
    steps = new RoleChangeSteps(asRole);
    world = await steps.build();
  });

  test.afterEach(async () => {
    await steps.teardown();
  });

  test('BK-2658: should refuse an Admin changing the Owner with 403 cannot_change_owner_role, given Elena is the Owner', async () => {
    const ownerId = steps.userId(world, 'owner');
    const admin = await steps.cookieOf('admin');
    await admin.members.refuseChangingTheOwner({ workspaceId: world.workspaceId, userId: ownerId });

    const owner = await steps.cookieOf('owner');
    const [, { workspace }] = await owner.workspaces.getWorkspace(world.workspaceId);
    expect(workspace.owner_user_id).toBe(ownerId);
  });

  test('BK-2659: should refuse changing one\'s own role with 409 cannot_change_own_role, given Owner or Admin, including the same role', async () => {
    const rows = [
      { actor: 'owner', role: 'admin' },
      { actor: 'admin', role: 'viewer' },
      { actor: 'admin', role: 'admin' },
    ] as const;

    for (const row of rows) {
      await test.step(`${row.actor} sends the request for self with "${row.role}"`, async () => {
        const client = await steps.cookieOf(row.actor);
        await client.members.refuseChangingOwnRole({
          workspaceId: world.workspaceId,
          userId: steps.userId(world, row.actor),
          role: row.role,
        });
      });
    }

    const owner = await steps.cookieOf('owner');
    await owner.members.expectRoleUnchanged({ workspaceId: world.workspaceId, userId: steps.userId(world, 'admin'), role: 'admin' });
    const [, { workspace }] = await owner.workspaces.getWorkspace(world.workspaceId);
    expect(workspace.owner_user_id).toBe(steps.userId(world, 'owner'));
  });

  test('BK-2660: should answer 422 invalid_member_role for the role owner, even from the Owner', async () => {
    const targetId = steps.userId(world, 'target');
    const owner = await steps.cookieOf('owner');
    await owner.members.refuseOwnerRoleRequest({ workspaceId: world.workspaceId, userId: targetId });

    await owner.members.expectRoleUnchanged({ workspaceId: world.workspaceId, userId: targetId, role: 'member' });
  });

  test('BK-2662: should refuse a Member sending the request with 403 not_an_admin, for a different role and for the same role', async () => {
    const viewerId = steps.userId(world, 'viewer');
    const member = await steps.cookieOf('member');

    for (const role of ['member', 'viewer'] as const) {
      await test.step(`member sends the request for the Viewer with "${role}"`, async () => {
        await member.members.refuseMemberSendingTheRequest({ workspaceId: world.workspaceId, userId: viewerId, role });
      });
    }

    const owner = await steps.cookieOf('owner');
    await owner.members.expectRoleUnchanged({ workspaceId: world.workspaceId, userId: viewerId, role: 'viewer' });
  });

  test('BK-2673: should refuse a role written directly through the data API with the user\'s own session, including self to owner', async () => {
    const adminId = steps.userId(world, 'admin');
    const teammateId = steps.userId(world, 'target');
    const admin = await steps.cookieOf('admin');
    await admin.auth.getMe();
    const jwt = SupabaseApi.accessTokenFromStorageState(await admin.request.storageState()) ?? '';
    expect(SupabaseApi.jwtExpiresAt(jwt), 'the Admin session JWT is live').toBeGreaterThan(Date.now());
    const supabase = admin.supabase;
    await supabase.connect();
    supabase.setAuthToken(jwt);

    const roleOf = (rows: MembershipRow[], userId: string) => rows.find(row => row.user_id === userId)?.role;
    const [, before] = await supabase.listMembershipRoles(world.workspaceId);
    expect(roleOf(before, adminId), 'the data API accepts the session and shows its own row').toBe('admin');
    expect(roleOf(before, teammateId)).toBe('member');

    const results = await supabase.refuseDirectDataApiRoleWrite({
      workspaceId: world.workspaceId,
      teammateUserId: teammateId,
      ownUserId: adminId,
    });
    await test.info().attach('data-api-statuses', {
      body: JSON.stringify(results.map(([response, body, attempt]) => ({
        attempt: attempt.label,
        status: response.status(),
        rows: Array.isArray(body) ? body.length : null,
        code: Array.isArray(body) ? null : (body as { code?: string } | null)?.code ?? null,
      })), null, 2),
      contentType: 'application/json',
    });

    const [, after] = await supabase.listMembershipRoles(world.workspaceId);
    expect(roleOf(after, adminId)).toBe('admin');
    expect(roleOf(after, teammateId)).toBe('member');
    const owner = await steps.cookieOf('owner');
    const [, { workspace }] = await owner.workspaces.getWorkspace(world.workspaceId);
    expect(workspace.owner_user_id).toBe(steps.userId(world, 'owner'));
  });

  test('BK-2674: should answer 401 unauthorized, given no session and no token', async ({ api }) => {
    const targetId = steps.userId(world, 'target');
    api.clearAuthToken();
    await api.members.refuseWithoutCredential({ workspaceId: world.workspaceId, userId: targetId });

    const owner = await steps.cookieOf('owner');
    await owner.members.expectRoleUnchanged({ workspaceId: world.workspaceId, userId: targetId, role: 'member' });
  });
});
