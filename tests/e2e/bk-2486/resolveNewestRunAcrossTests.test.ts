import { ATC_TITLE, BACKDATED_ROWS, PROJECT_NAME } from '@data/BK-2486';
import { LatestResultSteps } from '@steps/LatestResultSteps';
import { test } from '@TestFixture';

test.describe('BK-2486: the Run that started last decides', () => {
  test.describe.configure({ timeout: 240_000 });

  test('BK-2986: should let the newest Run decide across two Tests in either order, given the ATCs "Apply a loyalty code" and "Apply a gift code" chained in Tests T1 and T2', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
      const loyalty = await steps.atc(bench, ATC_TITLE.loyaltyCode);
      const gift = await steps.atc(bench, ATC_TITLE.giftCode);
      const t1 = await steps.chain(bench, [loyalty.id, gift.id]);
      const t2 = await steps.chain(bench, [loyalty.id, gift.id]);
      await steps.finishedRun(t1, ['passed', 'failed']);
      await steps.finishedRun(t2, ['failed', 'passed']);

      const owner = await uiAs('owner');
      const target = { workspaceId, projectSlug: bench.projectSlug };
      await owner.atcLibrary.lettersNewestRunDecideAcrossTwoTests({
        target,
        atc: { id: loyalty.id, title: ATC_TITLE.loyaltyCode },
        word: 'Fail',
      });
      await owner.atcLibrary.lettersNewestRunDecideAcrossTwoTests({
        target,
        atc: { id: gift.id, title: ATC_TITLE.giftCode },
        word: 'Pass',
      });
    });
  });

  for (const row of BACKDATED_ROWS) {
    test(`BK-3004: should pick the Run that started last and not the one that finished last, given a human Run and a CI Run back-dated by ${row.duration} s`, async ({ asRole, uiAs }) => {
      const steps = new LatestResultSteps(asRole);
      await steps.withSandbox(async (workspaceId) => {
        const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
        const atc = await steps.atc(bench, row.atc);
        const chained = await steps.chain(bench, [atc.id]);
        const humanRunId = await steps.finishedRun(chained, ['failed']);
        if (row.shown === 'Pass') {
          await steps.ageRun(humanRunId, row.duration + 5);
        }
        await steps.submittedRun(chained, { verdict: 'passed', durationSeconds: row.duration });

        const owner = await uiAs('owner');
        await owner.atcLibrary.picksRunThatStartedLast({
          target: { workspaceId, projectSlug: bench.projectSlug },
          atc: { id: atc.id, title: row.atc },
          word: row.shown,
        });
      });
    });
  }
});
