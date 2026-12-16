import type { RoleChangeWorld } from '@steps/RoleChangeSteps';

import { RoleChangeSteps } from '@steps/RoleChangeSteps';
import { test } from '@TestFixture';

test.describe('BK-2542: change a teammate role, members screen', { tag: ['@regression'] }, () => {
  let steps: RoleChangeSteps;
  let world: RoleChangeWorld;

  test.beforeEach(async ({ asRole }) => {
    steps = new RoleChangeSteps(asRole);
    world = await steps.build(['target']);
  });

  test.afterEach(async () => {
    await steps.teardown();
  });

  test('BK-2644: should raise a Member to Admin, name the teammate and both roles in the dialog and confirm with a message, given Elena on the members screen', async ({ uiAs }) => {
    const targetId = steps.userId(world, 'target');
    const owner = await uiAs('owner');
    await owner.workspaceMembers.goto(world.workspaceId);

    await owner.workspaceMembers.raiseMemberToAdminFromRoleControl({
      userId: targetId,
      email: await steps.emailOf('target'),
      workspaceName: world.workspaceName,
    });

    const ownerApi = await steps.cookieOf('owner');
    await ownerApi.members.expectRoleUnchanged({ workspaceId: world.workspaceId, userId: targetId, role: 'admin' });
  });
});
