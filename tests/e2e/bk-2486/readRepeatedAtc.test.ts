import { ATC_TITLE, LONG_CHAIN_POSITIONS, PROJECT_NAME } from '@data/BK-2486';
import { LatestResultSteps } from '@steps/LatestResultSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2486: an ATC repeated in a Test chain', () => {
  test.describe.configure({ timeout: 300_000 });

  test('BK-3015: should read Fail on the workbench and on the chat card for an ATC that sits in 501 Run positions, given the ATC "Apply a promo code to a long cart"', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
      const atc = await steps.atc(bench, ATC_TITLE.longCart);
      const chained = await steps.chain(bench, Array.from<string>({ length: LONG_CHAIN_POSITIONS }).fill(atc.id));
      const outcomes = Array.from({ length: LONG_CHAIN_POSITIONS }, (_, index) => (
        index === LONG_CHAIN_POSITIONS - 1 ? 'failed' as const : 'unmarked' as const
      ));
      await steps.finishedRun(chained, outcomes);

      const ownerApi = await asRole('owner');
      const owner = await uiAs('owner');
      await owner.atcLibrary.readsFailForAtcRepeated501Times({
        target: { workspaceId, projectSlug: bench.projectSlug },
        atc: { id: atc.id, title: ATC_TITLE.longCart },
        word: 'Fail',
      });
      expect(await ownerApi.assets.chatCardStatus({ workspaceId, atcId: atc.id, projectSlug: bench.projectSlug })).toBe('fail');
    });
  });
});
