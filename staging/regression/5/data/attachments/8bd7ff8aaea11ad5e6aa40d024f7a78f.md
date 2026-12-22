# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/bk-2474/refuseLostWriteAccess.test.ts >> BK-2474: bulk edit after write access is lost >> BK-3074: should state that nothing changed and that the user lacks permission and keep Apply unavailable, given the user is removed from the workspace after the list loaded
- Location: tests/e2e/bk-2474/refuseLostWriteAccess.test.ts:50:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('tests-list')
Expected: visible
Error: strict mode violation: getByTestId('tests-list') resolved to 2 elements:
    1) <div data-testid="tests-list" class="flex flex-1 flex-col overflow-hidden compact:overflow-y-auto compact:overflow-x-auto">…</div> aka getByRole('main').getByTestId('tests-list')
    2) <div data-testid="tests-list" class="flex flex-1 flex-col overflow-hidden compact:overflow-y-auto compact:overflow-x-auto">…</div> aka getByTestId('tests-list').nth(1)

Call log:
  - Expect "toBeVisible" getByTestId('tests-list') with timeout 10000ms
  - waiting for getByTestId('tests-list')

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - complementary [ref=e4]:
      - generic [ref=e5]:
        - generic [ref=e6]:
          - generic [ref=e7]: 分
          - generic [ref=e8]: Bunkai
        - generic [ref=e9]:
          - button "Team chat" [ref=e10] [cursor=pointer]
          - button "Notifications, all read" [ref=e14] [cursor=pointer]
          - link "New project" [ref=e18] [cursor=pointer]:
            - /url: /projects/new
      - button "QO qa-w4-mxybnt6ppzdm-ws-ozfk" [ref=e21] [cursor=pointer]:
        - generic [ref=e22]:
          - generic [ref=e23]: QO
          - generic [ref=e24]: qa-w4-mxybnt6ppzdm-ws-ozfk
      - button "Search or jump to… ⌘ K" [ref=e28] [cursor=pointer]:
        - generic [ref=e29]: Search or jump to…
        - generic [ref=e33]:
          - generic [ref=e34]: ⌘
          - generic [ref=e35]: K
      - navigation [ref=e36]:
        - link "Home" [ref=e37] [cursor=pointer]:
          - /url: /home
        - link "Activity" [ref=e42] [cursor=pointer]:
          - /url: /activity
        - link "Projects 1" [ref=e46] [cursor=pointer]:
          - /url: /projects
          - generic [ref=e47]: Projects
          - generic [ref=e50]: "1"
        - link "ATC Library 1" [ref=e51] [cursor=pointer]:
          - /url: /atcs
          - generic [ref=e52]: ATC Library
          - generic [ref=e55]: "1"
        - link "Test Runs 1" [ref=e56] [cursor=pointer]:
          - /url: /runs
          - generic [ref=e57]: Test Runs
          - generic [ref=e60]: "1"
        - link "Bug Reports 0" [ref=e61] [cursor=pointer]:
          - /url: /bugs
          - generic [ref=e62]: Bug Reports
          - generic [ref=e72]: "0"
        - link "Metrics" [ref=e73] [cursor=pointer]:
          - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/metrics
        - link "Settings" [ref=e77] [cursor=pointer]:
          - /url: /settings
      - generic [ref=e82]: Pinned projects
      - link "QAW4 qa-w4-mxybnt6ppzdm-project-dc08" [ref=e85] [cursor=pointer]:
        - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08
        - generic [ref=e86]: QAW4
        - generic [ref=e87]: qa-w4-mxybnt6ppzdm-project-dc08
      - button "BA bk-auto-w4-target-160458@olkiveneat.resend.app Member" [ref=e90] [cursor=pointer]:
        - generic [ref=e91]: BA
        - generic [ref=e92]:
          - generic [ref=e93]: bk-auto-w4-target-160458@olkiveneat.resend.app
          - generic [ref=e94]: Member
    - generic [ref=e100]:
      - generic [ref=e101]:
        - generic [ref=e103]:
          - generic "qa-w4-mxybnt6ppzdm-ws-ozfk" [ref=e104]
          - generic [ref=e105]: /
          - generic "qa-w4-mxybnt6ppzdm-project-dc08" [ref=e106]
          - generic [ref=e107]: /
          - generic "Tests" [ref=e108]
        - generic [ref=e109]:
          - searchbox "Filter ATCs by name, ID, or tag" [ref=e111]
          - searchbox "Filter Tests by tag" [ref=e113]
          - link "New ATC" [ref=e114] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/atcs/new
          - link "New Test" [ref=e116] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/tests/new
      - generic [ref=e118]:
        - navigation "Project sections" [ref=e119]:
          - link "All ATCs" [ref=e120] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08
          - link "Tests" [ref=e123] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/tests
          - link "Test Runs" [ref=e127] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/runs
          - link "Bug Reports" [ref=e130] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/bugs
          - link "Metrics" [ref=e140] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/metrics
          - link "Traceability" [ref=e143] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/traceability
          - link "Milestones" [ref=e148] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/milestones
          - link "Test Plans" [ref=e151] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/plans
          - link "Settings" [ref=e155] [cursor=pointer]:
            - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/settings
        - tablist "Project view" [ref=e160]:
          - tab "Tree" [selected] [ref=e161] [cursor=pointer]
          - tab "Table" [ref=e165] [cursor=pointer]
          - tab "Mind map" [ref=e168] [cursor=pointer]
      - generic [ref=e174]:
        - generic [ref=e175]:
          - generic [ref=e176]:
            - generic [ref=e177]: Select a module to view its ATCs
            - button "Import" [ref=e178] [cursor=pointer]
          - complementary [ref=e184]:
            - generic [ref=e185]:
              - generic [ref=e186]: Explorer
              - button "New module" [ref=e187] [cursor=pointer]
            - generic [ref=e189]:
              - button "all 1" [pressed] [ref=e190] [cursor=pointer]:
                - text: all
                - generic [ref=e191]: "1"
              - button "fail 0" [ref=e192] [cursor=pointer]:
                - text: fail
                - generic [ref=e193]: "0"
              - button "blocked 0" [ref=e194] [cursor=pointer]:
                - text: blocked
                - generic [ref=e195]: "0"
              - button "unrun 0" [ref=e196] [cursor=pointer]:
                - text: unrun
                - generic [ref=e197]: "0"
              - button "archived" [ref=e198] [cursor=pointer]
            - navigation [ref=e202]:
              - generic [ref=e203]:
                - generic [ref=e204]:
                  - button "Collapse module" [expanded] [ref=e205] [cursor=pointer]
                  - 'button "qa-w4-mxybnt6ppzdm-module-5yyj Most severe result: Pass 1" [ref=e208] [cursor=pointer]':
                    - generic [ref=e211]: qa-w4-mxybnt6ppzdm-module-5yyj
                    - 'img "Most severe result: Pass" [ref=e212]'
                    - generic [ref=e213]: "1"
                - generic [ref=e216]:
                  - button "Expand story" [ref=e217] [cursor=pointer]
                  - 'button "qa-w4-mxybnt6ppzdm I''ll navigate the back-end SMS alarm, that should microchip the DRAM pixel! Most severe result: Pass" [ref=e220] [cursor=pointer]':
                    - generic [ref=e224]: qa-w4-mxybnt6ppzdm I'll navigate the back-end SMS alarm, that should microchip the DRAM pixel!
                    - 'img "Most severe result: Pass" [ref=e225]'
          - generic [ref=e226]:
            - button "Tests 2" [expanded] [ref=e227] [cursor=pointer]:
              - generic [ref=e230]: Tests
              - generic [ref=e231]: "2"
            - generic [ref=e232]:
              - link "Login happy path 1" [ref=e233] [cursor=pointer]:
                - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/tests/5c1af14c-50b2-4417-98c0-1c589144cb68
                - generic [ref=e238]: Login happy path
                - generic [ref=e239]: "1"
              - link "qa-w4-mxybnt6ppzdm connecting the circuit won't do anything, we need to compress the haptic FTP pixel! 1" [ref=e241] [cursor=pointer]:
                - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/tests/45627c3d-5a56-4982-9f13-9f7366ba780b
                - generic [ref=e246]: qa-w4-mxybnt6ppzdm connecting the circuit won't do anything, we need to compress the haptic FTP pixel!
                - generic [ref=e247]: "1"
          - generic [ref=e250]:
            - button "Environments 1" [ref=e251] [cursor=pointer]:
              - generic [ref=e254]: Environments
              - generic [ref=e255]: "1"
            - button "Add environment" [ref=e256] [cursor=pointer]
        - separator "Drag to resize" [ref=e259]
        - main [ref=e260]:
          - generic [ref=e262]:
            - generic [ref=e263]:
              - heading "Tests 2 Tests in this project" [level=1] [ref=e265]:
                - text: Tests
                - generic [ref=e270]: 2 Tests in this project
              - group "Filter by automation status" [ref=e271]:
                - generic [ref=e272]: Status
                - button "Manual-only 2" [ref=e273] [cursor=pointer]:
                  - text: Manual-only
                  - generic [ref=e277]: "2"
                - button "Automation candidate 0" [ref=e278] [cursor=pointer]:
                  - text: Automation candidate
                  - generic [ref=e281]: "0"
                - button "Automated 0" [ref=e282] [cursor=pointer]:
                  - text: Automated
                  - generic [ref=e286]: "0"
              - paragraph [ref=e287]: Filter with the tag box above. Click a Test to open its chain.
            - table [ref=e289]:
              - rowgroup [ref=e290]:
                - row [ref=e291]:
                  - columnheader "Select all Tests shown" [ref=e292]:
                    - checkbox "Select all Tests shown" [ref=e293] [cursor=pointer]
                  - columnheader "Name" [ref=e294]:
                    - button "Name" [ref=e295] [cursor=pointer]
                  - columnheader "Chain" [ref=e296]:
                    - button "Chain" [ref=e297] [cursor=pointer]
                  - columnheader "Tags" [ref=e298]
                  - columnheader "Created" [ref=e299]:
                    - button "Created" [ref=e300] [cursor=pointer]
              - rowgroup [ref=e303]:
                - row [ref=e304]:
                  - cell [ref=e305]:
                    - checkbox "Select Login happy path" [ref=e306] [cursor=pointer]
                  - cell [ref=e307]:
                    - link "Login happy path Manual-only" [ref=e308] [cursor=pointer]:
                      - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/tests/5c1af14c-50b2-4417-98c0-1c589144cb68
                      - generic [ref=e313]: Login happy path
                      - generic [ref=e314]: Manual-only
                  - cell "1 ATC" [ref=e318]
                  - cell "—" [ref=e319]
                  - cell "2026-12-22" [ref=e320]
                - row [ref=e321]:
                  - cell [ref=e322]:
                    - checkbox "Select qa-w4-mxybnt6ppzdm connecting the circuit won't do anything, we need to compress the haptic FTP pixel!" [ref=e323] [cursor=pointer]
                  - cell [ref=e324]:
                    - link "qa-w4-mxybnt6ppzdm connecting the circuit won't do anything, we need to compress the haptic FTP pixel! Manual-only" [ref=e325] [cursor=pointer]:
                      - /url: /projects/qa-w4-mxybnt6ppzdm-project-dc08/tests/45627c3d-5a56-4982-9f13-9f7366ba780b
                      - generic [ref=e330]: qa-w4-mxybnt6ppzdm connecting the circuit won't do anything, we need to compress the haptic FTP pixel!
                      - generic [ref=e331]: Manual-only
                  - cell "1 ATC" [ref=e335]
                  - cell "—" [ref=e336]
                  - cell "2026-12-22" [ref=e337]
  - region "Notifications alt+T"
  - alert [ref=e338]
```

# Test source

```ts
  1   | import type { Locator, Response } from '@playwright/test';
  2   | import type { TestContextOptions } from '@TestContext';
  3   | 
  4   | import { expect } from '@playwright/test';
  5   | import { UiBase } from '@ui/UiBase';
  6   | import { atc, step } from '@utils/decorators';
  7   | 
  8   | const FORBIDDEN_COPY = 'You do not have permission to edit Tests in this project.';
  9   | 
  10  | export interface ListedTest {
  11  |   id: string
  12  |   title: string
  13  | }
  14  | 
  15  | interface BulkEditRequestBody {
  16  |   workspace_id?: string
  17  |   test_ids: string[]
  18  |   mode: string
  19  |   tags: string[]
  20  |   dry_run: boolean
  21  | }
  22  | 
  23  | export class ProjectTestsPage extends UiBase {
  24  |   constructor(options: TestContextOptions) {
  25  |     super(options);
  26  |   }
  27  | 
  28  |   private readonly checkbox = (title: string): Locator =>
  29  |     this.page.getByRole('checkbox', { name: `Select ${title}`, exact: true });
  30  | 
  31  |   private readonly selectAll = (): Locator =>
  32  |     this.page.getByRole('checkbox', { name: 'Select all Tests shown', exact: true });
  33  | 
  34  |   private readonly bar = (): Locator => this.page.getByTestId('tests-bulk-bar');
  35  | 
  36  |   private readonly tagField = (): Locator => this.page.getByTestId('tests-bulk-tags');
  37  | 
  38  |   private readonly reviewButton = (): Locator => this.page.getByTestId('tests-bulk-review');
  39  | 
  40  |   private readonly rowCheckboxes = (): Locator => this.page.locator('[data-testid^="tests-list-select-"]');
  41  | 
  42  |   private readonly rows = (): Locator => this.page.locator('[data-testid^="tests-list-row-"]');
  43  | 
  44  |   private async waitForPreview(): Promise<void> {
  45  |     await expect(this.page.getByTestId('tests-bulk-preview')).toBeVisible({ timeout: 25_000 });
  46  |   }
  47  | 
  48  |   private async reviewAndCaptureDryRun(): Promise<BulkEditRequestBody> {
  49  |     const requestPromise = this.page.waitForRequest(
  50  |       request => request.method() === 'POST' && request.url().includes('/api/v1/tests/bulk-edit'),
  51  |     );
  52  |     await this.reviewButton().click();
  53  |     const request = await requestPromise;
  54  |     return request.postDataJSON() as BulkEditRequestBody;
  55  |   }
  56  | 
  57  |   private async cancelDialog(): Promise<void> {
  58  |     await this.page.getByTestId('tests-bulk-cancel').click();
  59  |     await expect(this.page.getByTestId('tests-bulk-modal')).toHaveCount(0);
  60  |   }
  61  | 
  62  |   private async expectTagProblem(message: string | null): Promise<void> {
  63  |     const problem = this.page.getByTestId('tests-bulk-tags-problem');
  64  |     if (message === null) {
  65  |       await expect(problem).toHaveCount(0);
  66  |       return;
  67  |     }
  68  |     await expect(problem).toHaveText(message);
  69  |   }
  70  | 
  71  |   private async chooseRows(titles: string[]): Promise<void> {
  72  |     for (const title of titles) {
  73  |       await this.checkbox(title).check();
  74  |     }
  75  |   }
  76  | 
  77  |   private async submitRejectedBulkCall(action: () => Promise<void>): Promise<void> {
  78  |     const responsePromise = this.page.waitForResponse(
  79  |       (response: Response) => response.request().method() === 'POST' && response.url().includes('/api/v1/tests/bulk-edit'),
  80  |     );
  81  |     await action();
  82  |     const response = await responsePromise;
  83  |     expect(response.status()).toBe(403);
  84  |     expect(await response.text()).toContain('insufficient_role');
  85  |   }
  86  | 
  87  |   @step
  88  |   async activateWorkspace(workspaceId: string): Promise<void> {
  89  |     const response = await this.page.request.post(this.buildUrl('/api/v1/me/active-workspace'), {
  90  |       data: { workspace_id: workspaceId },
  91  |     });
  92  |     expect(response.status()).toBe(200);
  93  |   }
  94  | 
  95  |   @step
  96  |   async goto(projectSlug: string): Promise<void> {
  97  |     await this.page.goto(this.buildUrl(`/projects/${projectSlug}/tests`));
  98  |     const list = this.page.getByTestId('tests-list');
  99  |     await expect(list).toHaveCount(1);
> 100 |     await expect(list).toBeVisible();
      |                        ^ Error: expect(locator).toBeVisible() failed
  101 |   }
  102 | 
  103 |   @atc('BK-3035')
  104 |   async showSelectionControlsToWriter(args: { projectSlug: string, titles: string[], total: number }): Promise<void> {
  105 |     await this.goto(args.projectSlug);
  106 |     for (const title of args.titles) {
  107 |       await expect(this.checkbox(title)).toBeVisible();
  108 |     }
  109 |     await expect(this.selectAll()).toBeVisible();
  110 |     await expect(this.rowCheckboxes()).toHaveCount(args.total);
  111 |     await expect(this.page.getByTestId('tests-list-count')).toHaveText(`${args.total} Tests in this project`);
  112 |     await expect(this.page.getByTestId('tests-selection-count')).toHaveText('');
  113 |     await expect(this.bar()).toHaveCount(0);
  114 |   }
  115 | 
  116 |   @atc('BK-3036')
  117 |   async showNoSelectionControlsToViewer(args: { projectSlug: string, tests: ListedTest[], total: number }): Promise<void> {
  118 |     await this.goto(args.projectSlug);
  119 |     await expect(this.page.getByTestId('tests-list-count')).toHaveText(`${args.total} Tests in this project`);
  120 |     for (const listed of args.tests) {
  121 |       const link = this.page.getByTestId(`tests-list-open-${listed.id}`);
  122 |       await expect(link).toContainText(listed.title);
  123 |       await expect(link).toHaveAttribute('href', `/projects/${args.projectSlug}/tests/${listed.id}`);
  124 |     }
  125 |     await expect(this.page.getByRole('checkbox')).toHaveCount(0);
  126 |     await expect(this.page.getByTestId('tests-selection-count')).toHaveCount(0);
  127 |     await expect(this.bar()).toHaveCount(0);
  128 |   }
  129 | 
  130 |   @atc('BK-3037')
  131 |   async showBulkBarWithLiveCount(args: { projectSlug: string, first: string, second: string }): Promise<void> {
  132 |     await this.goto(args.projectSlug);
  133 |     const addressBefore = this.page.url();
  134 |     await this.chooseRows([args.first, args.second]);
  135 | 
  136 |     const headerCount = this.page.getByTestId('tests-selection-count');
  137 |     await expect(headerCount).toHaveText('2 selected');
  138 |     await expect(headerCount).toHaveAttribute('aria-live', 'polite');
  139 |     await expect(this.page.getByRole('region', { name: 'Bulk edit the selected Tests' })).toBeVisible();
  140 |     await expect(this.page.getByTestId('tests-bulk-selected')).toHaveText('2 Tests');
  141 |     const mode = this.page.getByTestId('tests-bulk-mode');
  142 |     await expect(mode.getByRole('option')).toHaveText(['Add tags', 'Remove tags']);
  143 |     await expect(mode).toHaveValue('add');
  144 |     await expect(this.tagField()).toHaveValue('');
  145 |     await expect(this.reviewButton()).toBeDisabled();
  146 |     await expect(this.page.getByTestId('tests-bulk-clear')).toBeEnabled();
  147 |     expect(this.page.url()).toBe(addressBefore);
  148 | 
  149 |     await this.checkbox(args.second).uncheck();
  150 |     await expect(headerCount).toHaveText('1 selected');
  151 |     await expect(this.page.getByTestId('tests-bulk-selected')).toHaveText('1 Test');
  152 |   }
  153 | 
  154 |   @atc('BK-3044')
  155 |   async refuseInvalidTagEntry(args: { projectSlug: string, title: string, entry: string, message: string | null }): Promise<void> {
  156 |     await this.goto(args.projectSlug);
  157 |     await this.checkbox(args.title).check();
  158 |     await this.tagField().fill(args.entry);
  159 |     await expect(this.reviewButton()).toBeDisabled();
  160 |     await this.expectTagProblem(args.message);
  161 |   }
  162 | 
  163 |   @atc('BK-3045')
  164 |   async acceptTagEntryAtLimits(args: { projectSlug: string, title: string, entry: string, sent: number, workspaceId: string }): Promise<void> {
  165 |     await this.goto(args.projectSlug);
  166 |     await this.checkbox(args.title).check();
  167 |     await this.tagField().fill(args.entry);
  168 |     await expect(this.reviewButton()).toBeEnabled();
  169 |     await this.expectTagProblem(null);
  170 | 
  171 |     const body = await this.reviewAndCaptureDryRun();
  172 |     expect(body.tags).toHaveLength(args.sent);
  173 |     expect(new Set(body.tags).size).toBe(args.sent);
  174 |     expect(body.workspace_id).toBe(args.workspaceId);
  175 |     expect(body.dry_run).toBe(true);
  176 |     await this.waitForPreview();
  177 |     await this.cancelDialog();
  178 |   }
  179 | 
  180 |   @atc('BK-3046')
  181 |   async measureTagLengthInCharacters(args: { projectSlug: string, title: string, tag: string, available: boolean, message: string | null }): Promise<void> {
  182 |     await this.goto(args.projectSlug);
  183 |     await this.checkbox(args.title).check();
  184 |     await this.tagField().fill(args.tag);
  185 |     if (args.available) {
  186 |       await expect(this.reviewButton()).toBeEnabled();
  187 |     }
  188 |     else {
  189 |       await expect(this.reviewButton()).toBeDisabled();
  190 |     }
  191 |     await this.expectTagProblem(args.message);
  192 |   }
  193 | 
  194 |   @atc('BK-3047')
  195 |   async parseTagEntry(args: { projectSlug: string, title: string, entry: string, wording: string, sent: readonly string[] }): Promise<void> {
  196 |     await this.goto(args.projectSlug);
  197 |     await this.checkbox(args.title).check();
  198 |     await expect(this.page.getByTestId('tests-bulk-mode')).toHaveValue('add');
  199 |     await this.tagField().fill(args.entry);
  200 | 
```