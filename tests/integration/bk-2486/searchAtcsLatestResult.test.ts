import { ATC_TITLE, PROJECT_NAME } from '@data/BK-2486';
import { LatestResultSteps } from '@steps/LatestResultSteps';
import { SeedSteps } from '@steps/SeedSteps';
import { test } from '@TestFixture';

test.describe('BK-2486: ATC search carries the latest Run result', () => {
  test('BK-3002: should return the derived result as status from GET /api/v1/atcs/search for every caller, given a token with atc:read', async ({ asRole }) => {
    const owner = await asRole('owner');
    const seed = new SeedSteps(asRole);
    const steps = new LatestResultSteps(asRole);
    const sandbox = await seed.sandboxWorkspace();
    const foreignSandbox = await (async () => {
      const outsider = await asRole('outsider');
      const [, created] = await outsider.workspaces.createWorkspace(seed.data.createWorkspace());
      const [, { project }] = await outsider.projects.createProject(created.workspace.id, seed.data.createProject());
      const [, { module }] = await outsider.projects.createModule(project.id, seed.data.createModule());
      const [, { user_story: story }] = await outsider.assets.createUserStory(module.id, seed.data.createUserStory());
      const [, { acceptance_criterion: criterion }] = await outsider.assets.createAcceptanceCriterion(story.id, {
        title: seed.data.createAcceptanceCriterionTitle(),
      });
      await outsider.assets.createAtc(seed.data.createAtc(
        { module_id: module.id, user_story_id: story.id, acceptance_criterion_ids: [criterion.id] },
        { title: ATC_TITLE.stackablePromo },
      ));
      return { workspaceId: created.workspace.id, projectId: project.id };
    })();

    try {
      const bench = await steps.workbench(sandbox.workspaceId, PROJECT_NAME.matrix);
      const stackable = await steps.atc(bench, ATC_TITLE.stackablePromo);
      const overLimit = await steps.atc(bench, ATC_TITLE.overCartLimit);
      await steps.atc(bench, ATC_TITLE.malformedPromo);

      const stackableTest = await steps.chain(bench, [stackable.id]);
      const overLimitTest = await steps.chain(bench, [overLimit.id]);
      await steps.finishedRun(stackableTest, ['failed']);
      await steps.finishedRun(overLimitTest, ['blocked']);

      await owner.assets.searchCarriesDerivedStatus({
        projectId: bench.projectId,
        query: 'promo',
        expected: {
          [ATC_TITLE.stackablePromo]: 'fail',
          [ATC_TITLE.overCartLimit]: 'blocked',
          [ATC_TITLE.malformedPromo]: 'unrun',
        },
        foreignProjectId: foreignSandbox.projectId,
      });
    }
    finally {
      await seed.removeSandbox(sandbox.workspaceId);
      const outsiderCookie = await asRole('outsider', { via: 'cookie' });
      await outsiderCookie.workspaces.softDeleteWorkspace(foreignSandbox.workspaceId);
    }
  });
});
