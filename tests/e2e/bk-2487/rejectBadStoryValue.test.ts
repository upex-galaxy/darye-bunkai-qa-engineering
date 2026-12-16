import { FOREIGN_STORY, MISSING_STORY_ID, OTHER_WORKSPACE } from '@data/BK-2487';
import { TraceabilitySteps } from '@steps/TraceabilitySteps';
import { test } from '@TestFixture';

test.describe('BK-2487: bad story values end in not found', () => {
  test('BK-2761: should show not found for a Story of another Project', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront([]);
    try {
      const other = await steps.seedOtherProject(storefront.workspaceId);
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.showsNotFoundForStoryOfAnotherProject({
        projectSlug: storefront.projectSlug,
        storyId: other.storyId,
        hiddenTexts: [FOREIGN_STORY.externalId, FOREIGN_STORY.title],
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });

  test('BK-2762: should show the same not found page for an unknown, malformed or repeated story value and no error detail', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront([]);
    try {
      const other = await steps.seedOtherProject(storefront.workspaceId);
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.showsSameNotFoundForBadStoryValues({
        projectSlug: storefront.projectSlug,
        referenceStoryId: other.storyId,
        cases: [
          { query: 'story=not-a-uuid', outcome: 'not-found' },
          { query: `story=${MISSING_STORY_ID}`, outcome: 'not-found' },
          { query: `story=${MISSING_STORY_ID}&story=${storefront.stories.us118.id}`, outcome: 'not-found' },
          { query: 'story=', outcome: 'picker' },
        ],
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });

  test('BK-2763: should show the same not found page for a Story of a workspace the user cannot read as for one that does not exist', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront([]);
    try {
      const foreign = await steps.seedOtherWorkspace();
      try {
        const owner = await uiAs('owner');
        await owner.traceability.activateWorkspace(storefront.workspaceId);

        await owner.traceability.expectSameNotFoundForForeignAndMissingStory({
          projectSlug: storefront.projectSlug,
          foreignStoryId: foreign.storyId,
          missingStoryId: MISSING_STORY_ID,
          forbiddenTerms: [OTHER_WORKSPACE.projectName, OTHER_WORKSPACE.story.externalId, OTHER_WORKSPACE.story.title],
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
});
