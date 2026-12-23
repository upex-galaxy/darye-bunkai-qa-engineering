import type { BulkWorld } from '@data/BK-2474';
import type { SandboxWorkspace } from '@data/types';

import { ADD_CASE, REMOVE_CASE } from '@data/BK-2099';
import { BulkTagsSteps } from '@steps/BulkTagsSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { test } from '@TestFixture';

test.describe('BK-2099: curate tags in bulk by API', { tag: ['@regression'] }, () => {
  let sandbox: SandboxWorkspace | undefined;
  let world: BulkWorld;

  test.afterEach(async ({ asRole }) => {
    if (sandbox) {
      await new SeedSteps(asRole).removeSandbox(sandbox.workspaceId);
      sandbox = undefined;
    }
  });

  test.describe('add', () => {
    test.beforeEach(async ({ asRole }) => {
      const seed = new SeedSteps(asRole);
      sandbox = await seed.sandboxWorkspace([]);
      const seeded = await seed.seededProject(sandbox.workspaceId);
      const tests = await new BulkTagsSteps(asRole).seedTests({ seeded, specs: [...ADD_CASE.seeds] });
      world = { sandbox, seeded, tests, total: ADD_CASE.seeds.length + 1 };
    });

    test('BK-2498: should report changed and unchanged per Test when adding "smoke", given a selection with an untagged Test, a Test tagged smoke and a Test tagged login', async ({ asRole }) => {
      const owner = await asRole('owner');
      await owner.tests.addTagReportingChangedAndUnchanged({
        workspaceId: world.seeded.workspaceId,
        tag: ADD_CASE.tag,
        testIds: ADD_CASE.seeds.map(seed => world.tests[seed.title].id),
      });
    });
  });

  test.describe('remove', () => {
    test.beforeEach(async ({ asRole }) => {
      const seed = new SeedSteps(asRole);
      sandbox = await seed.sandboxWorkspace([]);
      const seeded = await seed.seededProject(sandbox.workspaceId);
      const tests = await new BulkTagsSteps(asRole).seedTests({ seeded, specs: [...REMOVE_CASE.seeds] });
      world = { sandbox, seeded, tests, total: REMOVE_CASE.seeds.length + 1 };
    });

    test('BK-2506: should remove "regression" only from Tests carrying it, given a Test tagged regression and api and a Test tagged api', async ({ asRole }) => {
      const owner = await asRole('owner');
      await owner.tests.removeTagFromHoldersOnly({
        workspaceId: world.seeded.workspaceId,
        tag: REMOVE_CASE.tag,
        testIds: REMOVE_CASE.seeds.map(seed => world.tests[seed.title].id),
      });
    });
  });
});
