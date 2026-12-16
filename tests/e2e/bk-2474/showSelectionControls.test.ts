import { SELECTION_EXAMPLES, TITLES } from '@data/BK-2474';
import { BulkTagsSteps } from '@steps/BulkTagsSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { test } from '@TestFixture';

test.describe('BK-2474: selection controls on the Project Tests list', () => {
  let sandboxId: string | undefined;

  test.afterEach(async ({ asRole }) => {
    if (sandboxId) {
      await new SeedSteps(asRole).removeSandbox(sandboxId);
      sandboxId = undefined;
    }
  });

  test('BK-3035: should show a checkbox on every row and a select-all in the header and no bulk bar, given an Owner, an Admin or a Member opens the Tests list', async ({ asRole, uiAs }) => {
    const world = await new BulkTagsSteps(asRole).buildWorld(['admin', 'member'], [{ title: TITLES.login }, { title: TITLES.checkout }]);
    sandboxId = world.sandbox.workspaceId;

    for (const role of SELECTION_EXAMPLES) {
      const ui = await uiAs(role);
      await ui.projectTests.activateWorkspace(world.sandbox.workspaceId);
      await ui.projectTests.showSelectionControlsToWriter({
        projectSlug: world.seeded.projectSlug,
        titles: [TITLES.login, TITLES.checkout],
        total: world.total,
      });
    }
  });

  test('BK-3036: should show no row checkbox, no select-all and no bulk bar, given a Viewer opens the Tests list', async ({ asRole, uiAs }) => {
    const world = await new BulkTagsSteps(asRole).buildWorld(['viewer'], [{ title: TITLES.login }, { title: TITLES.checkout }]);
    sandboxId = world.sandbox.workspaceId;
    const viewer = await uiAs('viewer');
    await viewer.projectTests.activateWorkspace(world.sandbox.workspaceId);

    await viewer.projectTests.showNoSelectionControlsToViewer({
      projectSlug: world.seeded.projectSlug,
      tests: Object.values(world.tests),
      total: world.total,
    });
  });
});
