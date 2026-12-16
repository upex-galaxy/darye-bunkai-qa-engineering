import { buildBulkWorld, PAIRWISE_ROWS, PAIRWISE_SEEDS, snapshotTests, tagRange, TITLES } from '@data/BK-2474';
import { SeedSteps } from '@steps/SeedSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2474: confirmation preview of the bulk bar', () => {
  let sandboxId: string | undefined;

  test.afterEach(async ({ asRole }) => {
    if (sandboxId) {
      await new SeedSteps(asRole).removeSandbox(sandboxId);
      sandboxId = undefined;
    }
  });

  test('BK-3051: should preview 1 will change, 1 already as requested and 1 refused with the 20-tag reason by name and write nothing, given Add tag "smoke" on three Tests', async ({ asRole, uiAs }) => {
    const world = await buildBulkWorld(asRole, [], [
      { title: TITLES.login },
      { title: TITLES.cart, tags: ['smoke'] },
      { title: TITLES.invoice, tags: tagRange('i', 20) },
    ]);
    sandboxId = world.sandbox.workspaceId;
    const apiOwner = await asRole('owner');
    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);

    const before = await snapshotTests(apiOwner, world.tests);
    await owner.projectTests.previewMixedChange({
      projectSlug: world.seeded.projectSlug,
      titles: [TITLES.login, TITLES.cart, TITLES.invoice],
      tag: 'smoke',
      refusedTitle: TITLES.invoice,
    });
    const after = await snapshotTests(apiOwner, world.tests);

    expect(after).toEqual(before);
  });

  test('BK-3089: should classify every pair of mode, tag kind, Test state and hidden state as will change, already as requested or will be refused, given eight all-pairs rows', async ({ asRole, uiAs }) => {
    test.setTimeout(240_000);
    const world = await buildBulkWorld(asRole, [], PAIRWISE_SEEDS);
    sandboxId = world.sandbox.workspaceId;
    const apiOwner = await asRole('owner');
    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);

    const before = await snapshotTests(apiOwner, world.tests);
    for (const row of PAIRWISE_ROWS) {
      await owner.projectTests.previewPairwiseRow({
        projectSlug: world.seeded.projectSlug,
        title: row.title,
        hidden: row.hidden,
        hidingTag: 'api',
        mode: row.mode,
        tag: row.tag,
        changed: row.changed,
        unchanged: row.unchanged,
        refused: row.refused,
      });
    }
    const after = await snapshotTests(apiOwner, world.tests);

    expect(after).toEqual(before);
  });
});
