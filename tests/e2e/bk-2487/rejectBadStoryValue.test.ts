import { FOREIGN_STORY, MISSING_STORY_ID, OTHER_WORKSPACE } from '@data/BK-2487';
import { TraceabilitySteps } from '@steps/TraceabilitySteps';
import { expect, test } from '@TestFixture';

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
    const foreign = await steps.seedOtherWorkspace();
    try {
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      const foreignText = await owner.traceability.readNotFoundText({
        projectSlug: storefront.projectSlug,
        storyValue: foreign.storyId,
      });
      const missingText = await owner.traceability.readNotFoundText({
        projectSlug: storefront.projectSlug,
        storyValue: MISSING_STORY_ID,
      });

      expect(foreignText).toBe(missingText);
      for (const term of [OTHER_WORKSPACE.projectName, OTHER_WORKSPACE.story.externalId, OTHER_WORKSPACE.story.title]) {
        expect(foreignText).not.toContain(term);
      }
      await expect(owner.page.getByText(OTHER_WORKSPACE.story.title)).toHaveCount(0);
    }
    finally {
      await steps.removeWorkspaceAs('outsider', foreign.workspaceId);
      await steps.dispose(storefront.workspaceId);
    }
  });
});
