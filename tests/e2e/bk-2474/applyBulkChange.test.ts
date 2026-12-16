import { TITLES } from '@data/BK-2474';
import { BulkTagsSteps } from '@steps/BulkTagsSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2474: apply a bulk tag change', () => {
  let sandboxId: string | undefined;

  test.afterEach(async ({ asRole }) => {
    if (sandboxId) {
      await new SeedSteps(asRole).removeSandbox(sandboxId);
      sandboxId = undefined;
    }
  });

  test('BK-3059: should close the confirmation, clear the selection and show the new tags on the rows without a reload, keeping sort and filters, given Add tags "SMOKE, Login" on two Tests', async ({ asRole, uiAs }) => {
    const world = await new BulkTagsSteps(asRole).buildWorld([], [
      { title: TITLES.login },
      { title: TITLES.cart, tags: ['smoke'] },
    ]);
    sandboxId = world.sandbox.workspaceId;
    const apiOwner = await asRole('owner');
    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);

    await owner.projectTests.applyAddTagsAndSeeRows({
      projectSlug: world.seeded.projectSlug,
      first: world.tests[TITLES.login],
      second: world.tests[TITLES.cart],
      entry: 'SMOKE, Login',
      expectedChips: ['smoke', 'Login'],
    });

    for (const listed of [world.tests[TITLES.login], world.tests[TITLES.cart]]) {
      const { tags } = await apiOwner.tests.getTestState(listed.id);
      expect(tags).toEqual(['smoke', 'Login']);
    }
  });

  test('BK-3060: should remove a tag only from the Tests that hold it and say 1 Test changed and 1 already as requested, given Remove "REGRESSION" on two Tests', async ({ asRole, uiAs }) => {
    const world = await new BulkTagsSteps(asRole).buildWorld([], [
      { title: TITLES.passwordReset, tags: ['regression', 'api'] },
      { title: TITLES.guestCheckout, tags: ['api'] },
    ]);
    sandboxId = world.sandbox.workspaceId;
    const apiOwner = await asRole('owner');
    const owner = await uiAs('owner');
    await owner.projectTests.activateWorkspace(world.sandbox.workspaceId);
    const holder = world.tests[TITLES.passwordReset];
    const other = world.tests[TITLES.guestCheckout];
    const otherBefore = await apiOwner.tests.getTestState(other.id);

    await owner.projectTests.applyRemoveTagsFromHolders({
      projectSlug: world.seeded.projectSlug,
      holder,
      other,
      entry: 'REGRESSION',
      keptChip: 'api',
      removedChip: 'regression',
    });

    expect((await apiOwner.tests.getTestState(holder.id)).tags).toEqual(['api']);
    expect(await apiOwner.tests.getTestState(other.id)).toEqual(otherBefore);
  });
});
