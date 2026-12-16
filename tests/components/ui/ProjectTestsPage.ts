import type { Locator, Response } from '@playwright/test';
import type { TestContextOptions } from '@TestContext';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { atc, step } from '@utils/decorators';

const FORBIDDEN_COPY = 'You do not have permission to edit Tests in this project.';

export interface ListedTest {
  id: string
  title: string
}

interface BulkEditRequestBody {
  workspace_id?: string
  test_ids: string[]
  mode: string
  tags: string[]
  dry_run: boolean
}

export class ProjectTestsPage extends UiBase {
  constructor(options: TestContextOptions) {
    super(options);
  }

  private readonly checkbox = (title: string): Locator =>
    this.page.getByRole('checkbox', { name: `Select ${title}`, exact: true });

  private readonly selectAll = (): Locator =>
    this.page.getByRole('checkbox', { name: 'Select all Tests shown', exact: true });

  private readonly bar = (): Locator => this.page.getByTestId('tests-bulk-bar');

  private readonly tagField = (): Locator => this.page.getByTestId('tests-bulk-tags');

  private readonly reviewButton = (): Locator => this.page.getByTestId('tests-bulk-review');

  private readonly rowCheckboxes = (): Locator => this.page.locator('[data-testid^="tests-list-select-"]');

  private readonly rows = (): Locator => this.page.locator('[data-testid^="tests-list-row-"]');

  private async waitForPreview(): Promise<void> {
    await expect(this.page.getByTestId('tests-bulk-preview')).toBeVisible({ timeout: 25_000 });
  }

  private async reviewAndCaptureDryRun(): Promise<BulkEditRequestBody> {
    const requestPromise = this.page.waitForRequest(
      request => request.method() === 'POST' && request.url().includes('/api/v1/tests/bulk-edit'),
    );
    await this.reviewButton().click();
    const request = await requestPromise;
    return request.postDataJSON() as BulkEditRequestBody;
  }

  private async cancelDialog(): Promise<void> {
    await this.page.getByTestId('tests-bulk-cancel').click();
    await expect(this.page.getByTestId('tests-bulk-modal')).toHaveCount(0);
  }

  private async expectTagProblem(message: string | null): Promise<void> {
    const problem = this.page.getByTestId('tests-bulk-tags-problem');
    if (message === null) {
      await expect(problem).toHaveCount(0);
      return;
    }
    await expect(problem).toHaveText(message);
  }

  private async chooseRows(titles: string[]): Promise<void> {
    for (const title of titles) {
      await this.checkbox(title).check();
    }
  }

  private async submitRejectedBulkCall(action: () => Promise<void>): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (response: Response) => response.request().method() === 'POST' && response.url().includes('/api/v1/tests/bulk-edit'),
    );
    await action();
    const response = await responsePromise;
    expect(response.status()).toBe(403);
    expect(await response.text()).toContain('insufficient_role');
  }

  @step
  async activateWorkspace(workspaceId: string): Promise<void> {
    const response = await this.page.request.post(this.buildUrl('/api/v1/me/active-workspace'), {
      data: { workspace_id: workspaceId },
    });
    expect(response.status()).toBe(200);
  }

  @step
  async goto(projectSlug: string): Promise<void> {
    await this.page.goto(this.buildUrl(`/projects/${projectSlug}/tests`));
    const list = this.page.getByTestId('tests-list');
    await expect(list).toHaveCount(1);
    await expect(list).toBeVisible();
  }

  @atc('BK-3035')
  async showSelectionControlsToWriter(args: { projectSlug: string, titles: string[], total: number }): Promise<void> {
    await this.goto(args.projectSlug);
    for (const title of args.titles) {
      await expect(this.checkbox(title)).toBeVisible();
    }
    await expect(this.selectAll()).toBeVisible();
    await expect(this.rowCheckboxes()).toHaveCount(args.total);
    await expect(this.page.getByTestId('tests-list-count')).toHaveText(`${args.total} Tests in this project`);
    await expect(this.page.getByTestId('tests-selection-count')).toHaveText('');
    await expect(this.bar()).toHaveCount(0);
  }

  @atc('BK-3036')
  async showNoSelectionControlsToViewer(args: { projectSlug: string, tests: ListedTest[], total: number }): Promise<void> {
    await this.goto(args.projectSlug);
    await expect(this.page.getByTestId('tests-list-count')).toHaveText(`${args.total} Tests in this project`);
    for (const listed of args.tests) {
      const link = this.page.getByTestId(`tests-list-open-${listed.id}`);
      await expect(link).toContainText(listed.title);
      await expect(link).toHaveAttribute('href', `/projects/${args.projectSlug}/tests/${listed.id}`);
    }
    await expect(this.page.getByRole('checkbox')).toHaveCount(0);
    await expect(this.page.getByTestId('tests-selection-count')).toHaveCount(0);
    await expect(this.bar()).toHaveCount(0);
  }

  @atc('BK-3037')
  async showBulkBarWithLiveCount(args: { projectSlug: string, first: string, second: string }): Promise<void> {
    await this.goto(args.projectSlug);
    const addressBefore = this.page.url();
    await this.chooseRows([args.first, args.second]);

    const headerCount = this.page.getByTestId('tests-selection-count');
    await expect(headerCount).toHaveText('2 selected');
    await expect(headerCount).toHaveAttribute('aria-live', 'polite');
    await expect(this.page.getByRole('region', { name: 'Bulk edit the selected Tests' })).toBeVisible();
    await expect(this.page.getByTestId('tests-bulk-selected')).toHaveText('2 Tests');
    const mode = this.page.getByTestId('tests-bulk-mode');
    await expect(mode.getByRole('option')).toHaveText(['Add tags', 'Remove tags']);
    await expect(mode).toHaveValue('add');
    await expect(this.tagField()).toHaveValue('');
    await expect(this.reviewButton()).toBeDisabled();
    await expect(this.page.getByTestId('tests-bulk-clear')).toBeEnabled();
    expect(this.page.url()).toBe(addressBefore);

    await this.checkbox(args.second).uncheck();
    await expect(headerCount).toHaveText('1 selected');
    await expect(this.page.getByTestId('tests-bulk-selected')).toHaveText('1 Test');
  }

  @atc('BK-3044')
  async refuseInvalidTagEntry(args: { projectSlug: string, title: string, entry: string, message: string | null }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.checkbox(args.title).check();
    await this.tagField().fill(args.entry);
    await expect(this.reviewButton()).toBeDisabled();
    await this.expectTagProblem(args.message);
  }

  @atc('BK-3045')
  async acceptTagEntryAtLimits(args: { projectSlug: string, title: string, entry: string, sent: number, workspaceId: string }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.checkbox(args.title).check();
    await this.tagField().fill(args.entry);
    await expect(this.reviewButton()).toBeEnabled();
    await this.expectTagProblem(null);

    const body = await this.reviewAndCaptureDryRun();
    expect(body.tags).toHaveLength(args.sent);
    expect(new Set(body.tags).size).toBe(args.sent);
    expect(body.workspace_id).toBe(args.workspaceId);
    expect(body.dry_run).toBe(true);
    await this.waitForPreview();
    await this.cancelDialog();
  }

  @atc('BK-3046')
  async measureTagLengthInCharacters(args: { projectSlug: string, title: string, tag: string, available: boolean, message: string | null }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.checkbox(args.title).check();
    await this.tagField().fill(args.tag);
    if (args.available) {
      await expect(this.reviewButton()).toBeEnabled();
    }
    else {
      await expect(this.reviewButton()).toBeDisabled();
    }
    await this.expectTagProblem(args.message);
  }

  @atc('BK-3047')
  async parseTagEntry(args: { projectSlug: string, title: string, entry: string, wording: string, sent: readonly string[] }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.checkbox(args.title).check();
    await expect(this.page.getByTestId('tests-bulk-mode')).toHaveValue('add');
    await this.tagField().fill(args.entry);

    const body = await this.reviewAndCaptureDryRun();
    expect(body.mode).toBe('add');
    expect(body.tags).toEqual(args.sent);
    await expect(this.page.getByTestId('tests-bulk-change')).toHaveText(args.wording);
    await this.waitForPreview();
    await this.cancelDialog();
  }

  @atc('BK-3049')
  async limitSelectionSize(args: {
    projectSlug: string
    filterTag: string
    visible: number
    tag: string
    count: number
    available: boolean
    message: string | null
  }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.page.getByTestId('test-tag-filter').fill(args.filterTag);
    await expect(this.rows()).toHaveCount(args.visible);

    if (args.count >= args.visible - 2) {
      await this.selectAll().check();
      const boxes = await this.rowCheckboxes().all();
      for (let index = 0; index < args.visible - args.count; index++) {
        await boxes[index].uncheck();
      }
    }
    else {
      const [firstBox] = await this.rowCheckboxes().all();
      await firstBox.check();
    }

    if (args.count === 0) {
      await this.page.getByTestId('tests-bulk-clear').click();
      await expect(this.bar()).toHaveCount(0);
      await expect(this.page.getByTestId('tests-selection-count')).toHaveText('');
      return;
    }

    await expect(this.page.getByTestId('tests-selection-count')).toHaveText(`${args.count} selected`);
    await this.tagField().fill(args.tag);
    if (args.available) {
      await expect(this.reviewButton()).toBeEnabled();
    }
    else {
      await expect(this.reviewButton()).toBeDisabled();
    }
    const ceiling = this.page.getByTestId('tests-bulk-ceiling');
    if (args.message === null) {
      await expect(ceiling).toHaveCount(0);
    }
    else {
      await expect(ceiling).toHaveText(args.message);
    }
  }

  @atc('BK-3051')
  async previewMixedChange(args: { projectSlug: string, titles: string[], tag: string, refusedTitle: string }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.chooseRows(args.titles);
    await this.tagField().fill(args.tag);
    await this.reviewButton().click();
    await this.waitForPreview();

    await expect(this.page.getByTestId('tests-bulk-change')).toHaveText(`Add tag “${args.tag}”`);
    await expect(this.page.getByTestId('tests-bulk-count')).toHaveText(`${args.titles.length} Tests`);
    await expect(this.page.getByTestId('tests-bulk-n-changed')).toHaveText('1 will change');
    await expect(this.page.getByTestId('tests-bulk-n-unchanged')).toHaveText('1 already as requested (no write)');
    await expect(this.page.getByTestId('tests-bulk-n-refused')).toHaveText('1 will be refused');
    const refusal = this.page.getByTestId('tests-bulk-refusal-tags_limit_exceeded');
    await expect(refusal).toContainText('Would pass 20 tags (1)');
    await expect(refusal).toContainText(args.refusedTitle);
    await expect(this.page.getByTestId('tests-bulk-apply')).toHaveText('Apply to 1 Test');
    await this.cancelDialog();
  }

  @atc('BK-3089')
  async previewPairwiseRow(args: {
    projectSlug: string
    title: string
    hidden: boolean
    hidingTag: string
    mode: 'add' | 'remove'
    tag: string
    changed: number
    unchanged: number
    refused: number
  }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.checkbox(args.title).check();
    if (args.hidden) {
      await this.page.getByTestId('test-tag-filter').fill(args.hidingTag);
      await expect(this.checkbox(args.title)).toHaveCount(0);
      await expect(this.rowCheckboxes().filter({ visible: true })).not.toHaveCount(0);
    }
    await this.page.getByTestId('tests-bulk-mode').selectOption(args.mode);
    await this.tagField().fill(args.tag);
    await this.reviewButton().click();
    await this.waitForPreview();

    await expect(this.page.getByTestId('tests-bulk-n-changed')).toHaveText(new RegExp(`^${args.changed} will change`));
    await expect(this.page.getByTestId('tests-bulk-n-unchanged')).toHaveText(new RegExp(`^${args.unchanged} already as requested`));
    await expect(this.page.getByTestId('tests-bulk-n-refused')).toHaveText(new RegExp(`^${args.refused} will be refused`));
    if (args.refused > 0) {
      await expect(this.page.getByTestId('tests-bulk-refusal-tags_limit_exceeded')).toContainText('Would pass 20 tags (1)');
    }
    const hiddenLine = this.page.getByTestId('tests-bulk-dialog-hidden');
    if (args.hidden) {
      await expect(hiddenLine).toHaveText('1 selected Test is hidden by your current filters.');
    }
    else {
      await expect(hiddenLine).toHaveCount(0);
    }
    await this.cancelDialog();
  }

  @atc('BK-3059')
  async applyAddTagsAndSeeRows(args: {
    projectSlug: string
    first: ListedTest
    second: ListedTest
    entry: string
    expectedChips: string[]
  }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.page.getByTestId('tests-list-sort-name').click();
    await this.page.getByTestId('tests-list-sort-name').click();
    await expect(this.page).toHaveURL(/sort=name&dir=desc/);

    await this.chooseRows([args.first.title, args.second.title]);
    await this.tagField().fill(args.entry);
    await this.reviewButton().click();
    await this.waitForPreview();

    await this.page.evaluate(() => {
      (window as unknown as Record<string, unknown>).bk2474NoReload = true;
    });
    await this.page.getByTestId('tests-bulk-apply').click();

    await expect(this.page.getByText('2 Tests changed.', { exact: true })).toBeVisible();
    await expect(this.page.getByTestId('tests-bulk-modal')).toHaveCount(0);
    await expect(this.bar()).toHaveCount(0);
    await expect(this.page.getByTestId('tests-selection-count')).toHaveText('');
    for (const listed of [args.first, args.second]) {
      const row = this.page.getByTestId(`tests-list-row-${listed.id}`);
      for (const chip of args.expectedChips) {
        await expect(row.getByText(chip, { exact: true }).filter({ visible: true })).toHaveCount(1);
      }
    }
    expect(await this.page.evaluate(() => (window as unknown as Record<string, unknown>).bk2474NoReload)).toBe(true);

    await expect(this.page).toHaveURL(/sort=name&dir=desc/);
    const order = await this.rows().evaluateAll(elements => elements.map(element => element.getAttribute('data-testid')));
    expect(order).toContain(`tests-list-row-${args.first.id}`);
    expect(order).toContain(`tests-list-row-${args.second.id}`);
    expect(order.indexOf(`tests-list-row-${args.first.id}`)).toBeLessThan(order.indexOf(`tests-list-row-${args.second.id}`));
  }

  @atc('BK-3060')
  async applyRemoveTagsFromHolders(args: {
    projectSlug: string
    holder: ListedTest
    other: ListedTest
    entry: string
    keptChip: string
    removedChip: string
  }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.chooseRows([args.holder.title, args.other.title]);
    await this.page.getByTestId('tests-bulk-mode').selectOption('remove');
    await this.tagField().fill(args.entry);
    await this.reviewButton().click();
    await this.waitForPreview();
    await this.page.getByTestId('tests-bulk-apply').click();

    await expect(this.page.getByText('1 Test changed. 1 already as requested.', { exact: true })).toBeVisible();
    await expect(this.page.getByTestId('tests-bulk-modal')).toHaveCount(0);
    const row = this.page.getByTestId(`tests-list-row-${args.holder.id}`);
    await expect(row.getByText(args.keptChip, { exact: true }).filter({ visible: true })).toHaveCount(1);
    await expect(row.getByText(args.removedChip, { exact: true })).toHaveCount(0);
  }

  @atc('BK-3073')
  async refuseChangeAfterRoleLoss(args: {
    projectSlug: string
    title: string
    entry: string
    moment: 'before-review' | 'after-preview'
    demote: () => Promise<void>
  }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.checkbox(args.title).check();
    await this.tagField().fill(args.entry);

    if (args.moment === 'before-review') {
      await args.demote();
      await this.submitRejectedBulkCall(async () => { await this.reviewButton().click(); });
      await expect(this.page.getByTestId('tests-bulk-preview-failed')).toContainText('Nothing changed.');
      await expect(this.page.getByTestId('tests-bulk-preview-failed')).toContainText(FORBIDDEN_COPY);
      await expect(this.page.getByTestId('tests-bulk-apply')).toBeDisabled();
    }
    else {
      await this.reviewButton().click();
      await this.waitForPreview();
      await args.demote();
      await this.submitRejectedBulkCall(async () => { await this.page.getByTestId('tests-bulk-apply').click(); });
      await expect(this.page.getByTestId('tests-bulk-failed')).toContainText('Nothing changed.');
      await expect(this.page.getByTestId('tests-bulk-failed')).toContainText(FORBIDDEN_COPY);
      await expect(this.page.getByTestId('tests-bulk-apply')).toHaveCount(0);
      await expect(this.page.getByTestId('tests-bulk-retry')).toBeVisible();
      await expect(this.page.getByTestId('tests-bulk-close')).toBeVisible();
    }

    await this.page.reload();
    await expect(this.page.getByTestId('tests-list')).toHaveCount(1);
    await expect(this.page.getByTestId('tests-list')).toBeVisible();
    await expect(this.page.getByTitle(args.title, { exact: true })).toBeVisible();
    await expect(this.page.getByRole('checkbox')).toHaveCount(0);
    await expect(this.bar()).toHaveCount(0);
  }

  @atc('BK-3074')
  async refuseChangeAfterRemoval(args: { projectSlug: string, title: string, entry: string, remove: () => Promise<void> }): Promise<void> {
    await this.goto(args.projectSlug);
    await this.checkbox(args.title).check();
    await this.tagField().fill(args.entry);
    await args.remove();

    await this.submitRejectedBulkCall(async () => { await this.reviewButton().click(); });
    await expect(this.page.getByTestId('tests-bulk-preview-failed')).toContainText('Nothing changed.');
    await expect(this.page.getByTestId('tests-bulk-preview-failed')).toContainText(FORBIDDEN_COPY);
    await expect(this.page.getByTestId('tests-bulk-apply')).toBeDisabled();
  }
}
