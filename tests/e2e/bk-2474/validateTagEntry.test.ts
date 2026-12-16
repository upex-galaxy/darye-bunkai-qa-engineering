import {
  INVALID_ENTRY_EXAMPLES,
  LENGTH_EXAMPLES,
  LIMIT_ENTRY_EXAMPLES,
  PARSE_EXAMPLES,
  TITLES,
} from '@data/BK-2474';
import { BulkTagsSteps } from '@steps/BulkTagsSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { test } from '@TestFixture';

test.describe('BK-2474: tag entry rules of the bulk bar', () => {
  let sandboxId: string | undefined;

  test.afterEach(async ({ asRole }) => {
    if (sandboxId) {
      await new SeedSteps(asRole).removeSandbox(sandboxId);
      sandboxId = undefined;
    }
  });

  test('BK-3044: should keep Review change unavailable and name the problem, given nothing, only commas, 21 distinct tags or a 51-character tag is entered with 1 Test selected', async ({ asRole, uiAs }) => {
    test.setTimeout(180_000);
    const world = await new BulkTagsSteps(asRole).buildWorld([], [{ title: TITLES.login }]);
    sandboxId = world.sandbox.workspaceId;
    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);

    for (const example of INVALID_ENTRY_EXAMPLES) {
      await owner.projectTests.refuseInvalidTagEntry({
        projectSlug: world.seeded.projectSlug,
        title: TITLES.login,
        entry: example.entry,
        message: example.message,
      });
    }
  });

  test('BK-3045: should make Review change available and send exactly 20 tags, given 20 distinct tags with one of 50 characters, or the same 20 plus a repeated entry', async ({ asRole, uiAs }) => {
    test.setTimeout(180_000);
    const world = await new BulkTagsSteps(asRole).buildWorld([], [{ title: TITLES.login }]);
    sandboxId = world.sandbox.workspaceId;
    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);

    for (const example of LIMIT_ENTRY_EXAMPLES) {
      await owner.projectTests.acceptTagEntryAtLimits({
        projectSlug: world.seeded.projectSlug,
        title: TITLES.login,
        entry: example.entry,
        sent: example.sent,
        workspaceId: world.sandbox.workspaceId,
      });
    }
  });

  test('BK-3046: should count the length of a tag in characters, not code units, given 49, 50 and 51 ASCII characters and 50 and 51 emoji', async ({ asRole, uiAs }) => {
    test.setTimeout(180_000);
    const world = await new BulkTagsSteps(asRole).buildWorld([], [{ title: TITLES.login }]);
    sandboxId = world.sandbox.workspaceId;
    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);

    for (const example of LENGTH_EXAMPLES) {
      await owner.projectTests.measureTagLengthInCharacters({
        projectSlug: world.seeded.projectSlug,
        title: TITLES.login,
        tag: example.tag,
        available: example.available,
        message: example.message,
      });
    }
  });

  test('BK-3047: should split on commas only, keep inner spaces and custom casing, lowercase reserved tags and de-duplicate by the Test rule, given five entries', async ({ asRole, uiAs }) => {
    test.setTimeout(180_000);
    const world = await new BulkTagsSteps(asRole).buildWorld([], [{ title: TITLES.login }]);
    sandboxId = world.sandbox.workspaceId;
    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);

    for (const example of PARSE_EXAMPLES) {
      await owner.projectTests.parseTagEntry({
        projectSlug: world.seeded.projectSlug,
        title: TITLES.login,
        entry: example.entry,
        wording: example.wording,
        sent: example.sent,
      });
    }
  });
});
