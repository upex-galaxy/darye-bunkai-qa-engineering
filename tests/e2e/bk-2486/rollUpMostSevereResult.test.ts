import { ATC_TITLE, SEVERITY_PAIRS } from '@data/BK-2486';
import { LatestResultSteps } from '@steps/LatestResultSteps';
import { test } from '@TestFixture';

test.describe('BK-2486: containers show the most severe result beneath them', () => {
  test.describe.configure({ timeout: 300_000 });

  test('BK-2999: should show the most severe result under a User Story and its Module for six ATC pairs, given the Module "Rollup lab"', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId);
      const moduleId = await steps.module({ projectId: bench.projectId, name: 'Rollup lab' });
      const settled: { atcId: string, result: (typeof SEVERITY_PAIRS)[number]['first'] }[] = [];
      const stories: { storyId: string, word: (typeof SEVERITY_PAIRS)[number]['shown'] }[] = [];
      for (const pair of SEVERITY_PAIRS) {
        const story = await steps.userStory({ moduleId, title: pair.story });
        const where = { moduleId, userStoryId: story.userStoryId, criterionId: story.criterionId };
        const first = await steps.atcIn({ bench, title: `${pair.story} first ATC`, where });
        const second = await steps.atcIn({ bench, title: `${pair.story} second ATC`, where });
        settled.push({ atcId: first.id, result: pair.first }, { atcId: second.id, result: pair.second });
        stories.push({ storyId: story.userStoryId, word: pair.shown });
      }
      await steps.settle(bench, settled);

      const owner = await uiAs('owner');
      await owner.atcLibrary.showsMostSevereResultUnderStoryAndModule({
        target: { workspaceId, projectSlug: bench.projectSlug },
        stories,
        moduleId,
        moduleWord: 'Fail',
      });
    });
  });

  test('BK-3000: should roll nested Modules up from their live ATCs, ignore archived ATCs and show no dot for a Module without a live ATC, given the Modules "Nested lab" and "Empty lab"', async ({ asRole, uiAs }) => {
    const steps = new LatestResultSteps(asRole);
    await steps.withSandbox(async (workspaceId) => {
      const bench = await steps.workbench(workspaceId);
      const nestedId = await steps.module({ projectId: bench.projectId, name: 'Nested lab' });
      const childId = await steps.module({ projectId: bench.projectId, name: 'Nested lab / Promo codes', parentModuleId: nestedId });
      const emptyId = await steps.module({ projectId: bench.projectId, name: 'Empty lab' });

      const nestedStory = await steps.userStory({ moduleId: nestedId });
      const childStory = await steps.userStory({ moduleId: childId });
      const emptyStory = await steps.userStory({ moduleId: emptyId });
      const parentProbe = await steps.atcIn({ bench, title: ATC_TITLE.nestedParentProbe, where: { moduleId: nestedId, ...nestedStory } });
      const liveChild = await steps.atcIn({ bench, title: ATC_TITLE.rejectExpiredEuros, where: { moduleId: childId, ...childStory } });
      const archivedChild = await steps.atcIn({ bench, title: ATC_TITLE.archivedProbe, where: { moduleId: childId, ...childStory } });
      const archivedOnly = await steps.atcIn({ bench, title: ATC_TITLE.archivedOnlyProbe, where: { moduleId: emptyId, ...emptyStory } });
      await steps.settle(bench, [
        { atcId: parentProbe.id, result: 'passed' },
        { atcId: liveChild.id, result: 'failed' },
        { atcId: archivedChild.id, result: 'failed' },
        { atcId: archivedOnly.id, result: 'failed' },
      ]);
      await steps.archiveAtc(archivedChild.id);
      await steps.archiveAtc(archivedOnly.id);
      const liveTest = await steps.chain(bench, [liveChild.id]);

      const owner = await uiAs('owner');
      await owner.atcLibrary.rollsNestedModulesUpAndIgnoresArchivedAtcs({
        target: { workspaceId, projectSlug: bench.projectSlug },
        parentModuleId: nestedId,
        emptyModuleId: emptyId,
        beforeWord: 'Fail',
        afterWord: 'Pass',
        recordNewerRun: async () => {
          await steps.finishedRun(liveTest, ['passed']);
        },
      });
    });
  });
});
