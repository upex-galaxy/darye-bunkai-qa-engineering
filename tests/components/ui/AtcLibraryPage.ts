import type { Locator } from '@playwright/test';
import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { atc, step } from '@utils/decorators';

export type ResultWord = 'Pass' | 'Fail' | 'Blocked' | 'Skipped' | 'Running' | 'Unrun';

export interface AtcRef {
  id: string
  title: string
}

export interface WorkbenchTarget {
  workspaceId: string
  projectSlug: string
}

export interface SurfaceArgs {
  target: WorkbenchTarget
  atc: AtcRef
  word: ResultWord
  searchText: string
}

export interface TreeAndPageArgs {
  target: WorkbenchTarget
  atc: AtcRef
  word: ResultWord
}

export interface ExpectedResult {
  atc: AtcRef
  word: ResultWord
}

export class AtcLibraryPage extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  private dotName(word: ResultWord): string {
    return `Latest Run result: ${word}`;
  }

  private rollupName(word: ResultWord): string {
    return `Most severe result: ${word}`;
  }

  @step
  async selectWorkspace(workspaceId: string): Promise<void> {
    await this.page.goto(this.buildUrl('/home'));
    await this.page.getByTestId('workspace-switcher-trigger').click();
    await this.page.getByTestId(`workspace-switcher-item-${workspaceId}`).click();
    await expect(this.page.getByTestId('workspace-switcher-dropdown')).toBeHidden();
  }

  @step
  async goto(projectSlug: string): Promise<void> {
    await this.page.goto(this.buildUrl(`/projects/${projectSlug}`));
    await expect(this.page.getByTestId('view-toggle-tree')).toBeVisible();
  }

  @step
  async openWorkbench(args: { workspaceId: string, projectSlug: string }): Promise<void> {
    await this.selectWorkspace(args.workspaceId);
    await this.goto(args.projectSlug);
  }

  @step
  async expandExplorer(): Promise<void> {
    const collapsed = this.page.getByTestId('explorer-panel').locator('button[aria-label="Expand module"], button[aria-label="Expand story"]');
    for (let pass = 0; pass < 8; pass += 1) {
      if (await collapsed.count() === 0) { return; }
      // eslint-disable-next-line playwright/no-nth-methods -- expanding one container at a time, the list shrinks after each click
      await collapsed.first().click();
    }
  }

  @step
  async openAtcPage(args: { projectSlug: string, atcId: string }): Promise<void> {
    await this.page.goto(this.buildUrl(`/projects/${args.projectSlug}/atcs/${args.atcId}`));
    await expect(this.page.getByTestId('atc-editor-code')).toBeVisible();
  }

  @step
  async switchView(view: 'tree' | 'table' | 'mindmap'): Promise<void> {
    await this.page.getByTestId(`view-toggle-${view}`).click();
    await expect(this.page.getByTestId(`view-toggle-${view}`)).toHaveAttribute('aria-selected', 'true');
  }

  @step
  async expectTreeResult(expected: ExpectedResult): Promise<void> {
    await this.expandExplorer();
    const row = this.page.getByTestId('explorer-panel').locator(`a[href$="/atcs/${expected.atc.id}"]`);
    await expect(row.getByRole('img', { name: this.dotName(expected.word) })).toBeVisible();
  }

  @step
  async expectTableResult(expected: ExpectedResult): Promise<void> {
    const row = this.page.getByRole('row').filter({ has: this.page.locator(`a[href$="/atcs/${expected.atc.id}"]`) });
    await expect(row.locator('.status-chip')).toHaveAttribute('data-status', expected.word.toLowerCase());
  }

  @step
  async expectMindMapResult(expected: ExpectedResult): Promise<void> {
    const node = this.page.getByRole('link', { name: new RegExp(`${this.escape(expected.atc.title)}.*${this.dotName(expected.word)}`) });
    await expect(node).toBeVisible();
  }

  @step
  async expectAtcPageResult(expected: ExpectedResult): Promise<void> {
    const header = this.page.locator('[data-testid="atc-editor-code"] ~ [role="img"]');
    await expect(header).toHaveAccessibleName(this.dotName(expected.word));
  }

  @step
  async expectTabResult(expected: ExpectedResult): Promise<void> {
    const tab = this.page.getByTestId(`atc-tab-${expected.atc.id}`);
    await expect(tab.getByRole('img', { name: this.dotName(expected.word) })).toBeVisible();
  }

  @step
  async openAtcTabFromTree(atc: AtcRef): Promise<void> {
    await this.expandExplorer();
    await this.page.getByTestId('explorer-panel').locator(`a[href$="/atcs/${atc.id}"]`).click();
    await expect(this.page.getByTestId(`atc-tab-${atc.id}`)).toBeVisible();
  }

  @step
  async searchWorkbench(args: { text: string }): Promise<Locator> {
    const box = this.page.getByTestId('atc-search-filter');
    await box.fill(args.text);
    return this.page.getByTestId('atc-search-results');
  }

  @step
  async expectSearchResult(args: { results: Locator, expected: ExpectedResult }): Promise<void> {
    const item = args.results.getByTestId(`atc-search-result-${args.expected.atc.id}`);
    await expect(item.getByRole('img', { name: this.dotName(args.expected.word) })).toBeVisible();
  }

  @step
  async expectRollup(args: { rowTestId: string, word: ResultWord }): Promise<void> {
    await expect(this.page.getByTestId(args.rowTestId).getByRole('img', { name: this.rollupName(args.word) })).toBeVisible();
  }

  @step
  async expectResultOnEverySurface(args: SurfaceArgs): Promise<void> {
    const expected = { atc: args.atc, word: args.word };
    await this.openWorkbench(args.target);
    await this.expectTreeResult(expected);
    await this.openAtcTabFromTree(args.atc);
    await this.expectTabResult(expected);
    const results = await this.searchWorkbench({ text: args.searchText });
    await this.expectSearchResult({ results, expected });
    await this.page.getByTestId('atc-search-filter').fill('');
    await this.switchView('table');
    await this.expectTableResult(expected);
    await this.switchView('mindmap');
    await this.expectMindMapResult(expected);
    await this.openAtcPage({ projectSlug: args.target.projectSlug, atcId: args.atc.id });
    await this.expectAtcPageResult(expected);
  }

  @step
  async expectTreeAndAtcPage(args: TreeAndPageArgs): Promise<void> {
    const expected = { atc: args.atc, word: args.word };
    await this.openWorkbench(args.target);
    await this.expectTreeResult(expected);
    await this.openAtcPage({ projectSlug: args.target.projectSlug, atcId: args.atc.id });
    await this.expectAtcPageResult(expected);
  }

  @step
  async expectChipCount(args: { chip: 'all' | 'fail' | 'blocked' | 'unrun', count: number }): Promise<void> {
    await expect(this.page.getByTestId(`explorer-filter-${args.chip}`)).toHaveText(new RegExp(`(^|\\D)${args.count}\\s*$`));
  }

  @atc('BK-2980')
  async readsPassWhenNewestRunPassedAfterOlderFail(args: SurfaceArgs): Promise<void> {
    await this.expectResultOnEverySurface(args);
  }

  @atc('BK-2981')
  async readsFailWhenLatestRunMarkedFailed(args: SurfaceArgs): Promise<void> {
    await this.expectResultOnEverySurface(args);
  }

  @atc('BK-2983')
  async readsSkippedWhenNewestRunLeftAtcUnmarked(args: SurfaceArgs): Promise<void> {
    await this.expectResultOnEverySurface(args);
    await expect(this.page.getByRole('img', { name: this.dotName('Pass') })).toHaveCount(0);
  }

  @atc('BK-2984')
  async readsUnrunWhenNoRunContainsAtc(args: SurfaceArgs): Promise<void> {
    await this.expectResultOnEverySurface(args);
    await this.openWorkbench(args.target);
    await this.expectChipCount({ chip: 'unrun', count: 1 });
  }

  @atc('BK-2985')
  async readsRunningWhenNewestRunIsOpen(args: SurfaceArgs & { total: number }): Promise<void> {
    await this.expectResultOnEverySurface(args);
    await this.openWorkbench(args.target);
    await expect(this.page.getByTestId('explorer-filter-running')).toHaveCount(0);
    await this.expectChipCount({ chip: 'all', count: args.total });
  }

  @atc('BK-2986')
  async lettersNewestRunDecideAcrossTwoTests(args: TreeAndPageArgs): Promise<void> {
    await this.expectTreeAndAtcPage(args);
  }

  @atc('BK-3004')
  async picksRunThatStartedLast(args: TreeAndPageArgs): Promise<void> {
    await this.expectTreeAndAtcPage(args);
  }

  @atc('BK-3015')
  async readsFailForAtcRepeated501Times(args: TreeAndPageArgs): Promise<void> {
    await this.expectTreeAndAtcPage(args);
  }

  @step
  async expectTreeResults(args: { target: WorkbenchTarget, expected: ExpectedResult[] }): Promise<void> {
    await this.openWorkbench(args.target);
    for (const expected of args.expected) {
      await this.expectTreeResult(expected);
    }
  }

  @atc('BK-3017')
  async ignoresStoredStatusColumn(args: { target: WorkbenchTarget, expected: ExpectedResult[] }): Promise<void> {
    await this.expectTreeResults(args);
  }

  @atc('BK-3018')
  async matchesIndependentSqlOracle(args: { target: WorkbenchTarget, expected: ExpectedResult[] }): Promise<void> {
    await this.expectTreeResults(args);
  }

  @atc('BK-2997')
  async listsExactlyTheAtcsAChipCounts(
    args: { target: WorkbenchTarget, chip: 'fail' | 'blocked' | 'unrun', titles: readonly string[], total: number },
  ): Promise<void> {
    await this.openWorkbench(args.target);
    await this.expectChipCount({ chip: 'all', count: args.total });
    await this.page.getByTestId(`explorer-filter-${args.chip}`).click();
    await this.expectChipCount({ chip: args.chip, count: args.titles.length });
    await this.expandExplorer();
    const listed = this.page.getByTestId('explorer-panel').locator('a[href*="/atcs/"]').filter({ has: this.page.getByRole('img', { name: /Latest Run result/ }) });
    await expect(listed).toHaveCount(args.titles.length);
    for (const title of args.titles) {
      await expect(listed.filter({ hasText: title })).toHaveCount(1);
    }
    await this.page.getByTestId('explorer-filter-all').click();
    await this.expandExplorer();
    await expect(listed).toHaveCount(args.total);
    await this.switchView('table');
    await expect(this.page.locator('tbody tr')).toHaveCount(args.total);
  }

  @atc('BK-2999')
  async showsMostSevereResultUnderStoryAndModule(
    args: { target: WorkbenchTarget, stories: { storyId: string, word: ResultWord }[], moduleId: string, moduleWord: ResultWord },
  ): Promise<void> {
    await this.openWorkbench(args.target);
    for (const story of args.stories) {
      await this.expectRollup({ rowTestId: `story-row-${story.storyId}`, word: story.word });
    }
    await this.expectRollup({ rowTestId: `module-row-${args.moduleId}`, word: args.moduleWord });
  }

  @atc('BK-3000')
  async rollsNestedModulesUpAndIgnoresArchivedAtcs(args: {
    target: WorkbenchTarget
    parentModuleId: string
    emptyModuleId: string
    beforeWord: ResultWord
    afterWord: ResultWord
    recordNewerRun: () => Promise<void>
  }): Promise<void> {
    await this.openWorkbench(args.target);
    await this.expectRollup({ rowTestId: `module-row-${args.parentModuleId}`, word: args.beforeWord });
    await expect(this.page.getByTestId(`module-row-${args.emptyModuleId}`)).toBeVisible();
    await expect(this.page.getByTestId(`module-row-${args.emptyModuleId}`).getByRole('img', { name: /Most severe result/ })).toHaveCount(0);
    await args.recordNewerRun();
    await this.page.reload();
    await this.expectRollup({ rowTestId: `module-row-${args.parentModuleId}`, word: args.afterWord });
  }

  @atc('BK-3012')
  async exposesNothingToNonMember(args: { projectSlug: string, atcId: string, projectName: string }): Promise<void> {
    await this.page.goto(this.buildUrl(`/projects/${args.projectSlug}/atcs/${args.atcId}`));
    await expect(this.page.getByTestId('app-not-found')).toBeVisible();
    await expect(this.page.getByText(args.projectName)).toHaveCount(0);
    await expect(this.page.getByRole('img', { name: /Latest Run result/ })).toHaveCount(0);
  }

  private escape(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
