import { ATC_TITLE, CHIP_ROWS, PROJECT_NAME } from '@data/BK-2486';
import { LatestResultSteps } from '@steps/LatestResultSteps';
import { test } from '@TestFixture';

test.describe('BK-2486: explorer filter chips list the ATCs they count', () => {
  test.describe.configure({ timeout: 240_000 });

  for (const row of CHIP_ROWS) {
    test(`BK-2997: should list exactly the ATCs a chip counts and show as many Table rows as the "all" chip, given the same six ATCs (chip ${row.chip})`, async ({ asRole, uiAs }) => {
      const steps = new LatestResultSteps(asRole);
      await steps.withSandbox(async (workspaceId) => {
        const bench = await steps.workbench(workspaceId, PROJECT_NAME.chips);
        const items = [
          { title: ATC_TITLE.expiredPromo, result: 'failed' },
          { title: ATC_TITLE.payWithSavedCard, result: 'blocked' },
          { title: ATC_TITLE.malformedPromo, result: 'unrun' },
          { title: ATC_TITLE.discountLine, result: 'running' },
          { title: ATC_TITLE.removePromo, result: 'skipped' },
          { title: ATC_TITLE.stackablePromo, result: 'passed' },
        ] as const;
        const created = [];
        for (const item of items) {
          created.push({ atcId: (await steps.atc(bench, item.title)).id, result: item.result });
        }
        await steps.settle(bench, created);

        const owner = await uiAs('owner');
        await owner.atcLibrary.listsExactlyTheAtcsAChipCounts({
          target: { workspaceId, projectSlug: bench.projectSlug },
          chip: row.chip,
          titles: row.titles,
          total: items.length,
        });
      });
    });
  }
});
