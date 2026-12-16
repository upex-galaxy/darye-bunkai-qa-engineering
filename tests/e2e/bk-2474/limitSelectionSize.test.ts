import { CEILING_EXAMPLES } from '@data/BK-2474';
import { BulkTagsSteps } from '@steps/BulkTagsSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { test } from '@TestFixture';

const VOLUME = 201;
const FILTER_TAG = 'vol';

test.describe('BK-2474: selection ceiling of the bulk bar', () => {
  let sandboxId: string | undefined;

  test.afterEach(async ({ asRole }) => {
    if (sandboxId) {
      await new SeedSteps(asRole).removeSandbox(sandboxId);
      sandboxId = undefined;
    }
  });

  test('BK-3049: should refuse 201 selected Tests before any confirmation and allow 1, 199 and 200, given the tag filter "vol" shows 201 Tests', async ({ asRole, uiAs }) => {
    test.setTimeout(420_000);
    const world = await new BulkTagsSteps(asRole).buildWorld([], []);
    sandboxId = world.sandbox.workspaceId;
    await new BulkTagsSteps(asRole).seedVolumeTests(world.seeded, { count: VOLUME, tag: FILTER_TAG });

    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);
    for (const example of CEILING_EXAMPLES) {
      await owner.projectTests.limitSelectionSize({
        projectSlug: world.seeded.projectSlug,
        filterTag: FILTER_TAG,
        visible: VOLUME,
        tag: 'extra1',
        count: example.count,
        available: example.available,
        message: example.message,
      });
    }
  });
});
