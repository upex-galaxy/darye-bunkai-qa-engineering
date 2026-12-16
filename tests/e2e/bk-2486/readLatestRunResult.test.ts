import { ATC_TITLE, PROJECT_NAME } from '@data/BK-2486';
import { LatestResultSteps } from '@steps/LatestResultSteps';
import { test } from '@TestFixture';

test.describe('BK-2486: latest Run result on every surface of the workbench', () => {
  test.describe.configure({ timeout: 180_000 });

  test('BK-2980: should show Pass on the six surfaces when the newest Run passed after an older Run Failed, given the ATC "Apply an expired promo code"', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
      const atc = await steps.atc(bench, ATC_TITLE.expiredPromo);
      const chained = await steps.chain(bench, [atc.id]);
      await steps.finishedRun(chained, ['failed']);
      await steps.finishedRun(chained, ['passed']);

      const owner = await uiAs('owner');
      await owner.atcLibrary.readsPassWhenNewestRunPassedAfterOlderFail({
        target: { workspaceId, projectSlug: bench.projectSlug },
        atc: { id: atc.id, title: ATC_TITLE.expiredPromo },
        word: 'Pass',
        searchText: 'expired promo',
      });
    });
  });

  test('BK-2981: should show Fail on the six surfaces when the latest Run marked the ATC Failed, given the ATC "Apply a stackable promo code"', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
      const atc = await steps.atc(bench, ATC_TITLE.stackablePromo);
      const chained = await steps.chain(bench, [atc.id]);
      await steps.finishedRun(chained, ['failed']);

      const owner = await uiAs('owner');
      await owner.atcLibrary.readsFailWhenLatestRunMarkedFailed({
        target: { workspaceId, projectSlug: bench.projectSlug },
        atc: { id: atc.id, title: ATC_TITLE.stackablePromo },
        word: 'Fail',
        searchText: 'stackable',
      });
    });
  });

  test('BK-2983: should show Skipped and never Pass when the newest Run finished without a result for the ATC, given an earlier Run Passed', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
      const atc = await steps.atc(bench, ATC_TITLE.removePromo);
      const chained = await steps.chain(bench, [atc.id]);
      await steps.finishedRun(chained, ['passed']);
      await steps.finishedRun(chained, ['unmarked']);

      const owner = await uiAs('owner');
      await owner.atcLibrary.readsSkippedWhenNewestRunLeftAtcUnmarked({
        target: { workspaceId, projectSlug: bench.projectSlug },
        atc: { id: atc.id, title: ATC_TITLE.removePromo },
        word: 'Skipped',
        searchText: 'Remove a promo',
      });
    });
  });

  test('BK-2984: should show Unrun for an ATC that no Run contains, given the ATC "Reject a malformed promo code"', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
      const atc = await steps.atc(bench, ATC_TITLE.malformedPromo);

      const owner = await uiAs('owner');
      await owner.atcLibrary.readsUnrunWhenNoRunContainsAtc({
        target: { workspaceId, projectSlug: bench.projectSlug },
        atc: { id: atc.id, title: ATC_TITLE.malformedPromo },
        word: 'Unrun',
        searchText: 'malformed',
      });
    });
  });

  test('BK-2985: should show Running when the newest Run is in progress even though an earlier Run Passed, given the ATC "Show the discount line"', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
      const atc = await steps.atc(bench, ATC_TITLE.discountLine);
      const chained = await steps.chain(bench, [atc.id]);
      await steps.finishedRun(chained, ['passed']);
      await steps.openRun(chained);

      const owner = await uiAs('owner');
      await owner.atcLibrary.readsRunningWhenNewestRunIsOpen({
        target: { workspaceId, projectSlug: bench.projectSlug },
        atc: { id: atc.id, title: ATC_TITLE.discountLine },
        word: 'Running',
        searchText: 'discount line',
        total: 1,
      });
    });
  });
});
