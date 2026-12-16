import { TITLES } from '@data/BK-2474';
import { BulkTagsSteps } from '@steps/BulkTagsSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { test } from '@TestFixture';

test.describe('BK-2474: bulk bar on the Project Tests list', () => {
  let sandboxId: string | undefined;

  test.afterEach(async ({ asRole }) => {
    if (sandboxId) {
      await new SeedSteps(asRole).removeSandbox(sandboxId);
      sandboxId = undefined;
    }
  });

  test('BK-3037: should show the bulk bar with a live count, the two actions, a tag field, Review change and Clear selection, given two Tests are ticked', async ({ asRole, uiAs }) => {
    const world = await new BulkTagsSteps(asRole).buildWorld([], [{ title: TITLES.login }, { title: TITLES.checkout }]);
    sandboxId = world.sandbox.workspaceId;
    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);

    await owner.projectTests.showBulkBarWithLiveCount({
      projectSlug: world.seeded.projectSlug,
      first: TITLES.login,
      second: TITLES.checkout,
    });
  });
});
