import type { SeededStory, StoryKey } from '@data/BK-2487';
import type { Locator } from '@playwright/test';
import type { TestContextOptions } from '@TestContext';

import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chainCountsText, NO_STORY_SELECTED, seededTestTitle, STORIES } from '@data/BK-2487';
import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { atc, step } from '@utils/decorators';

const CHAIN_FILTER_KEYS = ['result', 'module', 'from', 'to', 'scope'];
const QUICK_PICK_DELAY_MS = 1500;

interface RecoveryRow {
  storyId: string
  name: string
  title: string
}

interface BadValueCase {
  query: string
  outcome: 'not-found' | 'picker'
}

export class TraceabilityPage extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  get picker(): Locator {
    return this.page.getByTestId('traceability-story-picker');
  }

  get chainView(): Locator {
    return this.page.getByTestId('traceability-chain-view');
  }

  get storyHead(): Locator {
    return this.page.getByRole('main').getByTestId('traceability-story-head');
  }

  get noStorySelected(): Locator {
    return this.page.getByTestId('traceability-no-story-selected');
  }

  get notFound(): Locator {
    return this.page.getByTestId('workbench-not-found');
  }

  private get addressParams(): URLSearchParams {
    return new URL(this.page.url()).searchParams;
  }

  private traceabilityUrl(projectSlug: string, query = ''): string {
    return this.buildUrl(`/projects/${projectSlug}/traceability${query ? `?${query}` : ''}`);
  }

  private async expectChainOf(story: SeededStory, key: StoryKey): Promise<void> {
    await expect(this.storyHead).toContainText(STORIES[key].title);
    await expect(this.storyHead).toContainText(chainCountsText(key));
    await expect(this.picker).toHaveValue(story.id);
    for (const criterionId of story.criterionIds) {
      await expect(this.page.getByTestId(`traceability-ac-${criterionId}`)).toBeVisible();
    }
  }

  @step
  async activateWorkspace(workspaceId: string): Promise<void> {
    const response = await this.page.request.post(this.buildUrl('/api/v1/me/active-workspace'), {
      headers: { 'Idempotency-Key': randomUUID() },
      data: { workspace_id: workspaceId },
    });
    expect(response.status()).toBe(200);
  }

  @step
  async goto(projectSlug: string): Promise<void> {
    await this.page.goto(this.traceabilityUrl(projectSlug));
  }

  @step
  async gotoStory(args: { projectSlug: string, storyValue: string }): Promise<void> {
    await this.page.goto(this.traceabilityUrl(args.projectSlug, `story=${args.storyValue}`));
  }

  @step
  async readNotFoundText(args: { projectSlug: string, storyValue: string }): Promise<string> {
    await this.gotoStory(args);
    await expect(this.notFound).toBeVisible();
    return this.notFound.innerText();
  }

  @atc('BK-2720')
  async listsLiveStoriesGroupedByModuleWithNoChain(
    args: { projectSlug: string, groups: { module: string, labels: string[] }[], absentLabel: string },
  ): Promise<void> {
    await this.page.goto(this.buildUrl(`/projects/${args.projectSlug}`));
    await this.page.getByTestId('project-subnav-traceability').click();

    await expect(this.picker).toBeVisible();
    await expect(this.page.getByLabel('User story', { exact: true })).toBeVisible();
    const groups = this.picker.locator('optgroup');
    await expect(groups).toHaveCount(args.groups.length);
    expect(await groups.evaluateAll(nodes => nodes.map(node => node.getAttribute('label'))))
      .toEqual(args.groups.map(group => group.module));
    for (const group of args.groups) {
      await expect(this.picker.locator(`optgroup[label="${group.module}"] option`)).toHaveText(group.labels);
    }
    await expect(this.picker.locator('option', { hasText: args.absentLabel })).toHaveCount(0);

    await expect(this.noStorySelected).toContainText(NO_STORY_SELECTED.heading);
    await expect(this.noStorySelected).toContainText(NO_STORY_SELECTED.body);
    await expect(this.chainView).toHaveCount(0);
    expect(this.addressParams.has('story')).toBe(false);
  }

  @atc('BK-2727')
  async picksStoryAndShowsItsChain(args: { projectSlug: string, story: SeededStory }): Promise<void> {
    await this.goto(args.projectSlug);
    await expect(this.noStorySelected).toBeVisible();

    await this.picker.selectOption({ label: args.story.label });

    await expect(this.page).toHaveURL(url => url.searchParams.get('story') === args.story.id);
    await this.expectChainOf(args.story, args.story.key);
    const params = this.addressParams;
    expect([...params.keys()]).toEqual(['story']);
    for (const key of CHAIN_FILTER_KEYS) {
      expect(params.has(key)).toBe(false);
    }
    await expect(this.picker.locator('option:checked')).toHaveText(args.story.label);
  }

  @atc('BK-2728')
  async keepsPickedStoryAcrossReloadSecondTabAndDeepLink(
    args: { projectSlug: string, story: SeededStory },
  ): Promise<void> {
    await this.goto(args.projectSlug);
    await this.picker.selectOption({ label: args.story.label });
    await expect(this.page).toHaveURL(url => url.searchParams.get('story') === args.story.id);
    await this.expectChainOf(args.story, args.story.key);
    const address = this.page.url();

    await this.page.reload();
    await this.expectChainOf(args.story, args.story.key);

    const secondTab = await this.page.context().newPage();
    const secondView = new TraceabilityPage({ page: secondTab, request: secondTab.request });
    await secondTab.goto(address);
    await secondView.expectChainOf(args.story, args.story.key);
    await secondTab.close();

    await this.page.goto('about:blank');
    await this.page.goto(address);
    await this.expectChainOf(args.story, args.story.key);
  }

  @atc('BK-2729')
  async leavesNoTraceOfPreviousChainAfterSwitch(
    args: { projectSlug: string, previous: SeededStory, next: SeededStory },
  ): Promise<void> {
    const previousKey = args.previous.key;
    const nextKey = args.next.key;
    await this.gotoStory({ projectSlug: args.projectSlug, storyValue: args.previous.id });
    await this.expectChainOf(args.previous, previousKey);

    await this.picker.selectOption({ label: args.next.label });

    await expect(this.page).toHaveURL(url => url.searchParams.get('story') === args.next.id);
    await this.expectChainOf(args.next, nextKey);
    for (const criterionId of args.previous.criterionIds) {
      await expect(this.page.getByTestId(`traceability-ac-${criterionId}`)).toHaveCount(0);
    }
    for (const title of STORIES[previousKey].criteria) {
      await expect(this.chainView.getByText(title)).toHaveCount(0);
    }
    await expect(this.chainView.getByText(seededTestTitle(previousKey))).toHaveCount(0);

    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.page.getByTestId('traceability-export-button').click(),
    ]);
    const slug = STORIES[nextKey].title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    expect(download.suggestedFilename()).toMatch(new RegExp(`^trace-${slug}-\\d{8}-\\d{6}\\.html$`));
    const content = await readFile(await download.path(), 'utf-8');
    expect(content).toContain(STORIES[nextKey].title);
    for (const title of STORIES[previousKey].criteria) {
      expect(content).not.toContain(title);
    }
  }

  @atc('BK-2732')
  async landsOnLastPickedStoryAfterTwoQuickPicks(
    args: { projectSlug: string, shown: SeededStory, first: SeededStory, last: SeededStory },
  ): Promise<void> {
    await this.gotoStory({ projectSlug: args.projectSlug, storyValue: args.shown.id });
    await this.expectChainOf(args.shown, args.shown.key);

    await this.page.route(/\/traceability\?.*story=/, async (route) => {
      if (route.request().headers().rsc === '1') {
        await new Promise(resolve => setTimeout(resolve, QUICK_PICK_DELAY_MS));
      }
      await route.continue();
    });
    await this.page.evaluate(({ lastId, lastTitle }) => {
      const mismatches: string[] = [];
      (window as unknown as { __mismatches: string[] }).__mismatches = mismatches;
      const check = () => {
        const select = document.querySelector<HTMLSelectElement>('[data-testid="traceability-story-picker"]');
        const head = document.querySelector('[data-testid="traceability-story-head"]');
        if (select && head && select.value === lastId && !(head.textContent ?? '').includes(lastTitle)) {
          mismatches.push(head.textContent ?? '');
        }
      };
      new MutationObserver(check).observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
      });
    }, { lastId: args.last.id, lastTitle: STORIES[args.last.key].title });

    try {
      await this.picker.selectOption({ label: args.first.label });
      await this.picker.selectOption({ label: args.last.label });

      await expect(this.page.getByTestId('traceability-loading')).toBeVisible();
      await expect(this.picker).toBeVisible();
      await expect(this.picker).toHaveValue(args.last.id);
      await expect(this.storyHead).toHaveCount(0);
      await this.expectChainOf(args.last, args.last.key);
      await expect(this.page).toHaveURL(url => url.searchParams.get('story') === args.last.id);
      const mismatches = await this.page.evaluate(
        () => (window as unknown as { __mismatches: string[] }).__mismatches,
      );
      expect(mismatches).toEqual([]);
    }
    finally {
      await this.page.unroute(/\/traceability\?.*story=/);
    }
  }

  @step
  async expectSameNotFoundForForeignAndMissingStory(
    args: { projectSlug: string, foreignStoryId: string, missingStoryId: string, forbiddenTerms: string[] },
  ): Promise<void> {
    const foreign = await this.page.goto(this.traceabilityUrl(args.projectSlug, `story=${args.foreignStoryId}`));
    await expect(this.notFound).toBeVisible();
    const foreignText = await this.notFound.innerText();
    const missing = await this.page.goto(this.traceabilityUrl(args.projectSlug, `story=${args.missingStoryId}`));
    await expect(this.notFound).toBeVisible();
    const missingText = await this.notFound.innerText();

    expect(foreign).not.toBeNull();
    expect(foreign?.status()).toBe(missing?.status());
    expect(foreignText).toBe(missingText);
    for (const term of args.forbiddenTerms) {
      expect(foreignText).not.toContain(term);
      await expect(this.page.locator('body')).not.toContainText(term);
    }
    await expect(this.chainView).toHaveCount(0);
  }

  @atc('BK-2737')
  async opensChainFromRecoveryCycleRowLink(
    args: { projectSlug: string, rows: RecoveryRow[] },
  ): Promise<void> {
    for (const row of args.rows) {
      await this.page.goto(this.buildUrl(`/projects/${args.projectSlug}/metrics`));
      const link = this.page.getByTestId(`recovery-cycle-link-${row.storyId}`);
      await expect(link).toBeVisible();
      await expect(link).toHaveAccessibleName(row.name);

      await link.click();

      await expect(this.page).toHaveURL(url => url.searchParams.get('story') === row.storyId);
      expect([...this.addressParams.keys()]).toEqual(['story']);
      await expect(this.storyHead).toContainText(row.title);
    }
  }

  @atc('BK-2740')
  async narrowsPickerFromTraceLinkAndResetsFromProjectNavigation(
    args: {
      projectSlug: string
      module: { id: string, name: string }
      scopedLabels: string[]
      allLabels: string[]
    },
  ): Promise<void> {
    await this.page.goto(this.buildUrl(`/projects/${args.projectSlug}/metrics`));
    const trace = this.page.getByRole('link', { name: `Trace ${args.module.name}`, exact: true });
    await expect(trace).toBeVisible();

    await trace.click();

    await expect(this.page).toHaveURL(url => url.searchParams.get('scope') === args.module.id);
    expect(this.addressParams.has('story')).toBe(false);
    await expect(this.picker.locator('option:not([disabled])')).toHaveText(args.scopedLabels);
    await expect(this.noStorySelected).toBeVisible();
    await expect(this.chainView).toHaveCount(0);

    await this.page.getByTestId('project-subnav-traceability').click();

    await expect(this.page).toHaveURL(url => !url.searchParams.has('scope'));
    await expect(this.picker.locator('option:not([disabled])')).toHaveText(args.allLabels);
    expect(this.addressParams.has('story')).toBe(false);
    await expect(this.noStorySelected).toBeVisible();
    await expect(this.chainView).toHaveCount(0);
  }

  @atc('BK-2750')
  async opensChainFromExplorerContextMenu(
    args: { projectSlug: string, story: SeededStory, moduleId: string },
  ): Promise<void> {
    await this.page.goto(this.buildUrl(`/projects/${args.projectSlug}`));
    const row = this.page.getByTestId(`story-row-${args.story.id}`);
    const toggle = this.page.getByTestId(`module-toggle-${args.moduleId}`);
    await expect(async () => {
      if ((await toggle.getAttribute('aria-expanded')) === 'false') {
        await toggle.click();
      }
      await expect(row).toBeVisible({ timeout: 1000 });
    }).toPass();

    await row.click({ button: 'right' });
    await this.page.getByTestId('ctx-view-evidence-chain').click();

    await expect(this.page).toHaveURL(url => url.searchParams.get('story') === args.story.id);
    expect([...this.addressParams.keys()]).toEqual(['story']);
    await expect(this.storyHead).toContainText(STORIES[args.story.key].title);
  }

  @atc('BK-2761')
  async showsNotFoundForStoryOfAnotherProject(
    args: { projectSlug: string, storyId: string, hiddenTexts: string[] },
  ): Promise<void> {
    await this.gotoStory({ projectSlug: args.projectSlug, storyValue: args.storyId });

    await expect(this.notFound).toBeVisible();
    await expect(this.chainView).toHaveCount(0);
    for (const text of args.hiddenTexts) {
      await expect(this.page.locator('body')).not.toContainText(text);
    }
  }

  @atc('BK-2762')
  async showsSameNotFoundForBadStoryValues(
    args: { projectSlug: string, referenceStoryId: string, cases: BadValueCase[] },
  ): Promise<void> {
    const reference = await this.readNotFoundText({ projectSlug: args.projectSlug, storyValue: args.referenceStoryId });
    for (const badCase of args.cases) {
      await this.page.goto(this.traceabilityUrl(args.projectSlug, badCase.query));
      if (badCase.outcome === 'not-found') {
        await expect(this.notFound).toBeVisible();
        expect(await this.notFound.innerText()).toBe(reference);
        await expect(this.chainView).toHaveCount(0);
      }
      else {
        await expect(this.noStorySelected).toContainText(NO_STORY_SELECTED.heading);
        await expect(this.picker).toBeVisible();
        await expect(this.notFound).toHaveCount(0);
      }
      await expect(this.page.locator('body')).not.toContainText(/stack trace|TypeError|at \S+ \(/);
    }
  }
}
