import { MODULE_NAMES, STORIES, storyLabel } from '@data/BK-2487';
import { TraceabilitySteps } from '@steps/TraceabilitySteps';
import { test } from '@TestFixture';

test.describe('BK-2487: open the evidence chain from where the Story is read', () => {
  test('BK-2737: should open the chain from the recovery-cycle row link with a name that carries the Story', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront(['us104', 'savedCards']);
    try {
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.opensChainFromRecoveryCycleRowLink({
        projectSlug: storefront.projectSlug,
        rows: [
          { storyId: storefront.stories.us104.id, name: storyLabel('us104'), title: STORIES.us104.title },
          { storyId: storefront.stories.savedCards.id, name: storyLabel('savedCards'), title: STORIES.savedCards.title },
        ],
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });

  test('BK-2740: should open a picker narrowed to Checkout from its Trace link and list every Story again from the project navigation', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront(['us104', 'us118', 'us127']);
    try {
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.narrowsPickerFromTraceLinkAndResetsFromProjectNavigation({
        projectSlug: storefront.projectSlug,
        module: { id: storefront.moduleIds.checkout, name: MODULE_NAMES.checkout },
        scopedLabels: [storyLabel('us104'), storyLabel('us118')],
        allLabels: [storyLabel('us104'), storyLabel('us118'), storyLabel('us127'), storyLabel('savedCards')],
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });

  test('BK-2750: should open the chain of the Story from View evidence chain in the explorer', async ({ asRole, uiAs }) => {
    const steps = new TraceabilitySteps(asRole);
    const storefront = await steps.arrangeStorefront(['us118']);
    try {
      const owner = await uiAs('owner');
      await owner.traceability.activateWorkspace(storefront.workspaceId);

      await owner.traceability.opensChainFromExplorerContextMenu({
        projectSlug: storefront.projectSlug,
        story: storefront.stories.us118,
        moduleId: storefront.moduleIds.checkout,
      });
    }
    finally {
      await steps.dispose(storefront.workspaceId);
    }
  });
});
