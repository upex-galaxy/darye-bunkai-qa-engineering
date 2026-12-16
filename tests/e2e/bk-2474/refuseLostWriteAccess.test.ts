import { TITLES } from '@data/BK-2474';
import { BulkTagsSteps } from '@steps/BulkTagsSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { expect, test } from '@TestFixture';

const MOMENTS = ['before-review', 'after-preview'] as const;

test.describe('BK-2474: bulk edit after write access is lost', () => {
  let sandboxId: string | undefined;

  test.afterEach(async ({ asRole }) => {
    if (sandboxId) {
      await new SeedSteps(asRole).removeSandbox(sandboxId);
      sandboxId = undefined;
    }
  });

  test('BK-3073: should state that nothing changed and that the user lacks permission and keep Apply unavailable, given the role changes to Viewer after the list loaded, before Review and between Review and Apply', async ({ asRole, uiAs }) => {
    const world = await new BulkTagsSteps(asRole).buildWorld(['target'], [{ title: TITLES.login }]);
    sandboxId = world.sandbox.workspaceId;
    const apiOwner = await asRole('owner');
    const ownerCookie = await asRole('owner', { via: 'cookie' });
    const targetId = world.sandbox.members.find(member => member.role === 'target')?.userId ?? '';
    const actor = await uiAs('target');
    await actor.projectTests.activateWorkspace(world.sandbox.workspaceId);

    for (const moment of MOMENTS) {
      await ownerCookie.members.changeMemberRole({
        workspaceId: world.sandbox.workspaceId,
        userId: targetId,
        payload: { role: 'member' },
      });
      await actor.projectTests.refuseChangeAfterRoleLoss({
        projectSlug: world.seeded.projectSlug,
        title: TITLES.login,
        entry: 'role1',
        moment,
        demote: async () => {
          await ownerCookie.members.changeMemberRole({
            workspaceId: world.sandbox.workspaceId,
            userId: targetId,
            payload: { role: 'viewer' },
          });
        },
      });
      expect((await apiOwner.tests.getTestState(world.tests[TITLES.login].id)).tags).toEqual([]);
    }
  });

  test('BK-3074: should state that nothing changed and that the user lacks permission and keep Apply unavailable, given the user is removed from the workspace after the list loaded', async ({ asRole, uiAs }) => {
    const world = await new BulkTagsSteps(asRole).buildWorld(['target'], [{ title: TITLES.login }]);
    sandboxId = world.sandbox.workspaceId;
    const apiOwner = await asRole('owner');
    const ownerCookie = await asRole('owner', { via: 'cookie' });
    const targetId = world.sandbox.members.find(member => member.role === 'target')?.userId ?? '';
    const actor = await uiAs('target');
    await actor.projectTests.activateWorkspace(world.sandbox.workspaceId);

    await actor.projectTests.refuseChangeAfterRemoval({
      projectSlug: world.seeded.projectSlug,
      title: TITLES.login,
      entry: 'gone1',
      remove: async () => {
        await ownerCookie.members.removeMember(world.sandbox.workspaceId, targetId);
      },
    });

    expect((await apiOwner.tests.getTestState(world.tests[TITLES.login].id)).tags).toEqual([]);
  });
});
