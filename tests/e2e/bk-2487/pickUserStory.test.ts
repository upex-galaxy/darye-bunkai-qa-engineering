import { MODULE_NAMES, storyLabel } from '@data/BK-2487';
import { TraceabilitySteps } from '@steps/TraceabilitySteps';
import { test } from '@TestFixture';

test.describe('BK-2487: pick a User Story on the Traceability page', () => {
  test('BK-2720: should list the live User Stories grouped by Module path and show no evidence chain', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront([]);
    try {
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.listsLiveStoriesGroupedByModuleWithNoChain({
        projectSlug: storefront.projectSlug,
        groups: [
          { module: MODULE_NAMES.checkout, labels: [storyLabel('us104'), storyLabel('us118')] },
          { module: MODULE_NAMES.search, labels: [storyLabel('us127'), storyLabel('savedCards')] },
        ],
        absentLabel: storyLabel('us090'),
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });

  test('BK-2727: should show the chain of the picked Story and write only story= into the address', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront(['us118']);
    try {
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.picksStoryAndShowsItsChain({
        projectSlug: storefront.projectSlug,
        story: storefront.stories.us118,
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });

  test('BK-2728: should show the same chain and a preselected picker after a reload, in another tab and from a deep link', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront(['us118']);
    try {
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.keepsPickedStoryAcrossReloadSecondTabAndDeepLink({
        projectSlug: storefront.projectSlug,
        story: storefront.stories.us118,
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });

  test('BK-2729: should leave no trace of the previous chain in the header, counts, criteria cards and Export snapshot', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront(['us104', 'us118']);
    try {
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.leavesNoTraceOfPreviousChainAfterSwitch({
        projectSlug: storefront.projectSlug,
        previous: storefront.stories.us104,
        next: storefront.stories.us118,
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });

  test('BK-2732: should land on the last picked Story when two picks follow each other before the first loads', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront(['us127', 'us104', 'us118']);
    try {
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.landsOnLastPickedStoryAfterTwoQuickPicks({
        projectSlug: storefront.projectSlug,
        shown: storefront.stories.us127,
        first: storefront.stories.us104,
        last: storefront.stories.us118,
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });
});
