import { ATC_TITLE, PROJECT_NAME } from '@data/BK-2486';
import { LatestResultSteps } from '@steps/LatestResultSteps';
import { expect, test } from '@TestFixture';

test.describe('BK-2486: a user outside the workspace reads nothing', () => {
  test.describe.configure({ timeout: 180_000 });

  test('BK-3012: should expose no workbench, no result and no hint that the Project exists to a user outside the workspace, given Ravi and the address of an ATC of Latest Results Matrix', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId, PROJECT_NAME.matrix);
      const atc = await steps.atc(bench, ATC_TITLE.stackablePromo);
      const chained = await steps.chain(bench, [atc.id]);
      await steps.finishedRun(chained, ['failed']);

      const ravi = await uiAs('outsider');
      await ravi.atcLibrary.exposesNothingToNonMember({
        projectSlug: bench.projectSlug,
        atcId: atc.id,
        projectName: PROJECT_NAME.matrix,
      });

      const raviApi = await asRole('outsider');
      const unknownProjectId = '00000000-0000-4000-8000-000000000000';
      const [foreign, foreignBody] = await raviApi.assets.searchAtcsUnchecked({ query: 'promo', project_id: bench.projectId });
      const [unknown, unknownBody] = await raviApi.assets.searchAtcsUnchecked({ query: 'promo', project_id: unknownProjectId });
      expect([200, 404]).toContain(unknown.status());
      expect(foreign.status()).toBe(unknown.status());
      expect(foreignBody).toEqual(unknownBody);
    });
  });
});
