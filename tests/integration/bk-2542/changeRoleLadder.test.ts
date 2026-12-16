import type { RoleChangeWorld } from '@steps/RoleChangeSteps';

import { RoleChangeSteps } from '@steps/RoleChangeSteps';
import { test } from '@TestFixture';

test.describe('BK-2542: change a teammate role, ladder', { tag: ['@regression'] }, () => {
  let steps: RoleChangeSteps;
  let world: RoleChangeWorld;

  test.beforeEach(async ({ asRole }) => {
    steps = new RoleChangeSteps(asRole);
    world = await steps.build();
  });

  test.afterEach(async () => {
    await steps.teardown();
  });

  test('BK-2645: should lower an Admin to Member, given another Admin confirms', async () => {
    const targetId = steps.userId(world, 'target');
    await steps.setRole(world, { target: 'target', role: 'admin' });

    const admin = await steps.cookieOf('admin');
    await admin.members.lowerAdminToMember({ workspaceId: world.workspaceId, userId: targetId });

    const owner = await steps.cookieOf('owner');
    await owner.members.expectRoleUnchanged({ workspaceId: world.workspaceId, userId: targetId, role: 'member' });
  });
});
