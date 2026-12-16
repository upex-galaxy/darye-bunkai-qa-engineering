import type { ResultWord } from '@ui/AtcLibraryPage';
import type { OracleResult } from '@utils/atcLatestResultOracle';

import { ATC_TITLE, PROJECT_NAME } from '@data/BK-2486';
import { LatestResultSteps } from '@steps/LatestResultSteps';
import { expect, test } from '@TestFixture';
import {
  countStoredStatusesOtherThanUnrun,
  oracleConfigured,
  readFunctionGrants,
  readLatestResults,
  readStoredStatuses,
} from '@utils/atcLatestResultOracle';

const INTENDED: Record<'passed' | 'failed' | 'blocked' | 'skipped' | 'running' | 'unrun', ResultWord> = {
  passed: 'Pass',
  failed: 'Fail',
  blocked: 'Blocked',
  skipped: 'Skipped',
  running: 'Running',
  unrun: 'Unrun',
};

const WORD: Record<OracleResult, ResultWord> = {
  pass: 'Pass',
  fail: 'Fail',
  blocked: 'Blocked',
  skipped: 'Skipped',
  running: 'Running',
  unrun: 'Unrun',
};

test.describe('BK-2486: the result comes from the Run history, checked against SQL', () => {
  test.describe.configure({ timeout: 240_000 });
  // eslint-disable-next-line playwright/no-skipped-test -- the approved plan skips these two Tests when the read-only SQL connection is absent
  test.skip(!oracleConfigured(), 'DBHUB_* read-only connection variables are not set, so the SQL oracle cannot run');

  test('BK-3017: should ignore the stored status column and read the Run history, given ATCs whose stored status holds unrun while their Runs say otherwise', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
      const stackable = await steps.atc(bench, ATC_TITLE.stackablePromo);
      const expired = await steps.atc(bench, ATC_TITLE.expiredPromo);
      const malformed = await steps.atc(bench, ATC_TITLE.malformedPromo);
      await steps.settle(bench, [
        { atcId: stackable.id, result: 'failed' },
        { atcId: expired.id, result: 'passed' },
      ]);

      const stored = await readStoredStatuses(bench.projectId);
      expect(stored.size).toBe(3);
      expect([...stored.values()].every(value => value === 'unrun')).toBe(true);
      const derived = await readLatestResults(bench.projectId);
      expect(derived.get(stackable.id)).toBe('fail');
      expect(derived.get(expired.id)).toBe('pass');
      expect(derived.has(malformed.id)).toBe(false);

      const owner = await uiAs('owner');
      await owner.atcLibrary.ignoresStoredStatusColumn({
        target: { workspaceId, projectSlug: bench.projectSlug },
        expected: [
          { atc: { id: stackable.id, title: ATC_TITLE.stackablePromo }, word: 'Fail' },
          { atc: { id: expired.id, title: ATC_TITLE.expiredPromo }, word: 'Pass' },
          { atc: { id: malformed.id, title: ATC_TITLE.malformedPromo }, word: 'Unrun' },
        ],
      });

      expect(await countStoredStatusesOtherThanUnrun()).toBe(0);
    });
  });

  test('BK-3018: should give the same result on every surface as an independent SQL read of the rule, and expose the function only to authenticated and service_role, given the Projects Latest Results Matrix and Latest Results Chips', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const owner = await uiAs('owner');
      const seeds = [
        { name: PROJECT_NAME.matrix, items: [
          { title: ATC_TITLE.expiredPromo, result: 'failed' },
          { title: ATC_TITLE.stackablePromo, result: 'passed' },
          { title: ATC_TITLE.malformedPromo, result: 'unrun' },
        ] },
        { name: PROJECT_NAME.chips, items: [
          { title: ATC_TITLE.payWithSavedCard, result: 'blocked' },
          { title: ATC_TITLE.removePromo, result: 'skipped' },
          { title: ATC_TITLE.discountLine, result: 'running' },
        ] },
      ] as const;

      for (const seed of seeds) {
        const bench = await steps.workbench(workspaceId, seed.name);
        const created = [];
        for (const item of seed.items) {
          const atc = await steps.atc(bench, item.title);
          created.push({ atcId: atc.id, title: item.title, result: item.result });
        }
        await steps.settle(bench, created);

        const oracle = await readLatestResults(bench.projectId);
        for (const item of created) {
          expect(WORD[oracle.get(item.atcId) ?? 'unrun'], item.title).toBe(INTENDED[item.result]);
        }
        await owner.atcLibrary.matchesIndependentSqlOracle({
          target: { workspaceId, projectSlug: bench.projectSlug },
          expected: created.map(item => ({
            atc: { id: item.atcId, title: item.title },
            word: WORD[oracle.get(item.atcId) ?? 'unrun'],
          })),
        });
      }

      const grants = await readFunctionGrants();
      expect(grants).toEqual({ securityDefiner: true, anon: false, authenticated: true, serviceRole: true });
    });
  });
});
