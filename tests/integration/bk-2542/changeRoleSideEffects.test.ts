import type { RoleChangeWorld } from '@steps/RoleChangeSteps';

import { BUGS_BEYOND_ONE_PAGE } from '@data/BK-2542';
import { DataFactory } from '@DataFactory';
import { RoleChangeSteps } from '@steps/RoleChangeSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2542: change a teammate role, side effects', { tag: ['@regression'] }, () => {
  let steps: RoleChangeSteps;
  let world: RoleChangeWorld;

  test.beforeEach(async ({ asRole }) => {
    steps = new RoleChangeSteps(asRole);
    world = await steps.build();
  });

  test.afterEach(async () => {
    await steps.teardown();
  });

  test('BK-2647: should let a Viewer raised to Member create an ATC on the next action, given a session opened before the change', async ({ asRole }) => {
    const targetId = steps.userId(world, 'target');
    const targetSession = await asRole('target');
    await steps.setRole(world, { target: 'target', role: 'viewer' });
    const project = await new SeedSteps(asRole).seededProject(world.workspaceId);

    const admin = await steps.cookieOf('admin');
    await admin.members.raiseViewerToMember({ workspaceId: world.workspaceId, userId: targetId });

    const [response, { atc }] = await targetSession.assets.createAtc(DataFactory.createAtc({
      module_id: project.moduleId,
      user_story_id: project.userStoryId,
      acceptance_criterion_ids: [project.acceptanceCriterionId],
    }));
    expect(response.status()).toBe(201);
    expect(atc.id).toBeTruthy();
  });

  test('BK-2649: should lower an Admin to Viewer and unassign both of the Admin\'s Bugs, given Priya holds 2 Bugs', async () => {
    const targetId = steps.userId(world, 'target');
    await steps.setRole(world, { target: 'target', role: 'admin' });
    const bugIds = await steps.assignBugs(world, { count: 2, assignee: 'target' });

    const admin = await steps.cookieOf('admin');
    await admin.members.lowerAdminToViewerUnassigningBugs({
      workspaceId: world.workspaceId,
      userId: targetId,
      expectedUnassigned: 2,
    });

    const bugs = await (await steps.bugs()).listAllWorkspaceBugs(world.workspaceId);
    const touched = bugs.filter(bug => bugIds.includes(bug.id));
    expect(touched).toHaveLength(2);
    expect(touched.every(bug => bug.assignee_user_id === null)).toBe(true);
  });

  test('BK-2678: should unassign and count all 51 Bugs, given Lucia holds more Bugs than one list page', async () => {
    test.setTimeout(420_000);
    const targetId = steps.userId(world, 'target');
    const bugIds = await steps.assignBugs(world, { count: BUGS_BEYOND_ONE_PAGE, assignee: 'target' });

    const admin = await steps.cookieOf('admin');
    await admin.members.lowerMemberToViewerUnassigningManyBugs({
      workspaceId: world.workspaceId,
      userId: targetId,
      expectedUnassigned: BUGS_BEYOND_ONE_PAGE,
    });

    const bugs = await (await steps.bugs()).listAllWorkspaceBugs(world.workspaceId);
    const touched = bugs.filter(bug => bugIds.includes(bug.id));
    expect(touched).toHaveLength(BUGS_BEYOND_ONE_PAGE);
    expect(touched.filter(bug => bug.assignee_user_id === targetId)).toHaveLength(0);

    const owner = await steps.cookieOf('owner');
    const unassignedEntries: string[] = [];
    let cursor: string | undefined;
    do {
      const [, page] = await owner.activity.listActivity({ workspace_id: world.workspaceId, kind: 'bugs', limit: 50, cursor });
      for (const item of page.items) {
        if (item.action === 'bug.unassigned') {
          unassignedEntries.push(item.id);
        }
      }
      cursor = page.next_cursor ?? undefined;
    } while (cursor);
    expect(unassignedEntries).toHaveLength(BUGS_BEYOND_ONE_PAGE);
  });
});
