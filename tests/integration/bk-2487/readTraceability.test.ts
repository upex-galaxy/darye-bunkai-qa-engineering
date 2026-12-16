import { MISSING_STORY_ID, OTHER_WORKSPACE, STORIES } from '@data/BK-2487';
import { TraceabilitySteps } from '@steps/TraceabilitySteps';
import { test } from '@TestFixture';

test.describe('BK-2487: traceability API', () => {
  test('BK-2763: should answer the same 404 for a Story of a workspace the user cannot read as for one that does not exist', async ({ asRole }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront([]);
    try {
      const foreign = await steps.seedOtherWorkspace();
      try {
        const owner = await asRole('owner', { via: 'cookie' });

        await owner.projects.answersSameForForeignAndMissingStory({
          projectId: storefront.projectId,
          foreignStoryId: foreign.storyId,
          missingStoryId: MISSING_STORY_ID,
          forbiddenTerms: [
            OTHER_WORKSPACE.projectName,
            OTHER_WORKSPACE.story.externalId,
            OTHER_WORKSPACE.story.title,
            foreign.workspaceId,
          ],
        });
      }
      finally {
        await steps.removeWorkspaceAs('outsider', foreign.workspaceId);
      }
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });

  test('BK-2764: should return 400 for a non-UUID story value, 404 for a Story of another Project and 200 for an own Story', async ({ asRole }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront(['us118']);
    try {
      const other = await steps.seedOtherProject(storefront.workspaceId);
      const owner = await asRole('owner', { via: 'cookie' });
      const cases = [
        { storyValue: 'not-a-uuid', expectedStatus: 400 as const },
        { storyValue: other.storyId, expectedStatus: 404 as const },
        { storyValue: storefront.stories.us118.id, expectedStatus: 200 as const, expectedStoryTitle: STORIES.us118.title },
      ];

      for (const apiCase of cases) {
        await owner.projects.readsTraceabilityOrRefusesBadStoryValue({ projectId: storefront.projectId, ...apiCase });
      }
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });
});
