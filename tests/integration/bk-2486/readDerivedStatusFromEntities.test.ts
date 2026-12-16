import { ATC_TITLE } from '@data/BK-2486';
import { LatestResultSteps } from '@steps/LatestResultSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { test } from '@TestFixture';

test.describe('BK-2486: derived result on the ATC and Test reads', () => {
  test('BK-3019: should return the derived result from GET /api/v1/atcs/{id} and GET /api/v1/tests/{id} on the deployed build, given the defect BK-2719 fix is merged', async ({ asRole }) => {
    const owner = await asRole('owner');
    const seed = new SeedSteps(asRole);
    const steps = new LatestResultSteps(asRole);
    const sandbox = await seed.sandboxWorkspace();

    try {
      const bench = await steps.workbench(sandbox.workspaceId);
      const stackable = await steps.atc(bench, ATC_TITLE.stackablePromo);
      const chained = await steps.chain(bench, [stackable.id]);
      await steps.finishedRun(chained, ['failed']);

      await owner.assets.readsDerivedStatusFromAtcAndTest({
        atcId: stackable.id,
        testId: chained.testId,
        expectedAtcStatus: 'fail',
      });
    }
    finally {
      await seed.removeSandbox(sandbox.workspaceId);
    }
  });
});
