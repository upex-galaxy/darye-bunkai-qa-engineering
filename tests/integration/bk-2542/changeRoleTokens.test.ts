import type { RoleChangeWorld } from '@steps/RoleChangeSteps';

import { DataFactory } from '@DataFactory';
import { RoleChangeSteps } from '@steps/RoleChangeSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2542: change a teammate role, tokens', { tag: ['@regression'] }, () => {
  let steps: RoleChangeSteps;
  let world: RoleChangeWorld;

  test.beforeEach(async ({ asRole }) => {
    steps = new RoleChangeSteps(asRole);
    world = await steps.build();
  });

  test.afterEach(async () => {
    await steps.teardown();
  });

  test('BK-2669: should refuse a lowered Admin\'s token on an admin route with 403 and keep the token unrevoked, given Priya was lowered to Member', async () => {
    await steps.setRole(world, { target: 'target', role: 'admin' });
    const { client, tokenId } = await steps.mintBoundAdminToken(world, 'target');
    await client.members.listInvites(world.workspaceId);
    await steps.setRole(world, { target: 'target', role: 'member' });

    await client.members.refuseInviteFromLoweredAdminToken({
      workspaceId: world.workspaceId,
      payload: { email: DataFactory.createUser().email, role: 'member' },
    });

    const targetCookie = await steps.cookieOf('target');
    const [, { tokens }] = await targetCookie.tokens.listTokens();
    const token = tokens.find(listed => listed.id === tokenId);
    expect(token).toBeDefined();
    expect(token?.revoked_at).toBeNull();
  });

  test('BK-2670: should answer 403 for a token without the workspace:admin scope, before any other check except 401', async ({ asRole }) => {
    const targetId = steps.userId(world, 'target');
    const adminToken = await asRole('admin');
    await adminToken.members.refuseTokenWithoutAdminScope({ workspaceId: world.workspaceId, userId: targetId });

    const owner = await steps.cookieOf('owner');
    await owner.members.expectRoleUnchanged({ workspaceId: world.workspaceId, userId: targetId, role: 'member' });
  });

  test('BK-2691: should let a bound workspace:admin token change a role, given Mateo holds it', async () => {
    const targetId = steps.userId(world, 'target');
    const { client } = await steps.mintBoundAdminToken(world, 'admin');
    await client.members.changeRoleWithBoundAdminToken({ workspaceId: world.workspaceId, userId: targetId });

    const owner = await steps.cookieOf('owner');
    const [, page] = await owner.activity.listActivity({ workspace_id: world.workspaceId, kind: 'members', limit: 50 });
    const entry = page.items.find(item => item.action === 'member.role_changed' && item.payload.user_id === targetId);
    expect(entry?.actor.user_id).toBe(steps.userId(world, 'admin'));
  });
});
