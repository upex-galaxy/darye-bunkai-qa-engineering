# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/bk-2474/showSelectionControls.test.ts >> BK-2474: selection controls on the Project Tests list >> BK-3035: should show a checkbox on every row and a select-all in the header and no bulk bar, given an Owner, an Admin or a Member opens the Tests list
- Location: tests/e2e/bk-2474/showSelectionControls.test.ts:16:3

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
          - button "Notifications, 1 unread" [ref=e14] [cursor=pointer]:
            - generic [ref=e18]: "1"
          - link "New project" [ref=e19] [cursor=pointer]:
            - /url: /projects/new
      - button "QS qa-w4-mxzpp98ofjai-ws-srhc" [ref=e22] [cursor=pointer]:
        - generic [ref=e23]:
          - generic [ref=e24]: QS
          - generic [ref=e25]: qa-w4-mxzpp98ofjai-ws-srhc
      - button "Search or jump to… ⌘ K" [ref=e29] [cursor=pointer]:
        - generic [ref=e30]: Search or jump to…
        - generic [ref=e34]:
          - generic [ref=e35]: ⌘
          - generic [ref=e36]: K
      - navigation [ref=e37]:
        - link "Home" [ref=e38] [cursor=pointer]:
          - /url: /home
        - link "Activity" [ref=e43] [cursor=pointer]:
          - /url: /activity
        - link "Projects 1" [ref=e47] [cursor=pointer]:
          - /url: /projects
          - generic [ref=e48]: Projects
          - generic [ref=e51]: "1"
        - link "ATC Library 1" [ref=e52] [cursor=pointer]:
          - /url: /atcs
          - generic [ref=e53]: ATC Library
          - generic [ref=e56]: "1"
        - link "Test Runs 1" [ref=e57] [cursor=pointer]:
          - /url: /runs
          - generic [ref=e58]: Test Runs
          - generic [ref=e61]: "1"
        - link "Bug Reports 0" [ref=e62] [cursor=pointer]:
          - /url: /bugs
          - generic [ref=e63]: Bug Reports
          - generic [ref=e73]: "0"
        - link "Metrics" [ref=e74] [cursor=pointer]:
          - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/metrics
        - link "Settings" [ref=e78] [cursor=pointer]:
          - /url: /settings
      - generic [ref=e83]: Pinned projects
      - link "QAW4 qa-w4-mxzpp98ofjai-project-m17m" [ref=e86] [cursor=pointer]:
        - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m
        - generic [ref=e87]: QAW4
        - generic [ref=e88]: qa-w4-mxzpp98ofjai-project-m17m
      - button "BA bk-auto-w4-owner-f40db1@olkiveneat.resend.app Owner" [ref=e91] [cursor=pointer]:
        - generic [ref=e92]: BA
        - generic [ref=e93]:
          - generic [ref=e94]: bk-auto-w4-owner-f40db1@olkiveneat.resend.app
          - generic [ref=e95]: Owner
    - generic [ref=e101]:
      - generic [ref=e102]:
        - generic [ref=e104]:
          - generic "qa-w4-mxzpp98ofjai-ws-srhc" [ref=e105]
          - generic [ref=e106]: /
          - generic "qa-w4-mxzpp98ofjai-project-m17m" [ref=e107]
          - generic [ref=e108]: /
          - generic "Tests" [ref=e109]
        - generic [ref=e110]:
          - searchbox "Filter ATCs by name, ID, or tag" [ref=e112]
          - searchbox "Filter Tests by tag" [ref=e114]
          - link "New ATC" [ref=e115] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/atcs/new
          - link "New Test" [ref=e117] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/tests/new
      - generic [ref=e119]:
        - navigation "Project sections" [ref=e120]:
          - link "All ATCs" [ref=e121] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m
          - link "Tests" [ref=e124] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/tests
          - link "Test Runs" [ref=e128] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/runs
          - link "Bug Reports" [ref=e131] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/bugs
          - link "Metrics" [ref=e141] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/metrics
          - link "Traceability" [ref=e144] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/traceability
          - link "Milestones" [ref=e149] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/milestones
          - link "Test Plans" [ref=e152] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/plans
          - link "Settings" [ref=e156] [cursor=pointer]:
            - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/settings
        - tablist "Project view" [ref=e161]:
          - tab "Tree" [selected] [ref=e162] [cursor=pointer]
          - tab "Table" [ref=e166] [cursor=pointer]
          - tab "Mind map" [ref=e169] [cursor=pointer]
      - generic [ref=e175]:
        - generic [ref=e176]:
          - generic [ref=e177]:
            - generic [ref=e178]: Select a module to view its ATCs
            - button "Import" [ref=e179] [cursor=pointer]
          - complementary [ref=e185]:
            - generic [ref=e186]:
              - generic [ref=e187]: Explorer
              - button "New module" [ref=e188] [cursor=pointer]
            - generic [ref=e190]:
              - button "all 1" [pressed] [ref=e191] [cursor=pointer]:
                - text: all
                - generic [ref=e192]: "1"
              - button "fail 0" [ref=e193] [cursor=pointer]:
                - text: fail
                - generic [ref=e194]: "0"
              - button "blocked 0" [ref=e195] [cursor=pointer]:
                - text: blocked
                - generic [ref=e196]: "0"
              - button "unrun 0" [ref=e197] [cursor=pointer]:
                - text: unrun
                - generic [ref=e198]: "0"
              - button "archived" [ref=e199] [cursor=pointer]
            - navigation [ref=e203]:
              - generic [ref=e204]:
                - generic [ref=e205]:
                  - button "Collapse module" [expanded] [ref=e206] [cursor=pointer]
                  - 'button "qa-w4-mxzpp98ofjai-module-5y8q Most severe result: Pass 1" [ref=e209] [cursor=pointer]':
                    - generic [ref=e212]: qa-w4-mxzpp98ofjai-module-5y8q
                    - 'img "Most severe result: Pass" [ref=e213]'
                    - generic [ref=e214]: "1"
                - generic [ref=e217]:
                  - button "Expand story" [ref=e218] [cursor=pointer]
                  - 'button "qa-w4-mxzpp98ofjai The IB hard drive is down, reboot the multi-byte feed so we can generate the THX driver! Most severe result: Pass" [ref=e221] [cursor=pointer]':
                    - generic [ref=e225]: qa-w4-mxzpp98ofjai The IB hard drive is down, reboot the multi-byte feed so we can generate the THX driver!
                    - 'img "Most severe result: Pass" [ref=e226]'
          - generic [ref=e227]:
            - button "Tests 3" [expanded] [ref=e228] [cursor=pointer]:
              - generic [ref=e231]: Tests
              - generic [ref=e232]: "3"
            - generic [ref=e233]:
              - link "Checkout declined card 1" [ref=e234] [cursor=pointer]:
                - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/tests/fd23bfdd-3501-4fed-ace9-cf2bd6e89584
                - generic [ref=e239]: Checkout declined card
                - generic [ref=e240]: "1"
              - link "Login happy path 1" [ref=e242] [cursor=pointer]:
                - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/tests/afe51567-e76f-45e4-b386-999331c78ccb
                - generic [ref=e247]: Login happy path
                - generic [ref=e248]: "1"
              - link "qa-w4-mxzpp98ofjai You can't hack the bandwidth without overriding the primary VGA panel! 1" [ref=e250] [cursor=pointer]:
                - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/tests/20b169ad-470d-4f5f-8dc2-4815b6033284
                - generic [ref=e255]: qa-w4-mxzpp98ofjai You can't hack the bandwidth without overriding the primary VGA panel!
                - generic [ref=e256]: "1"
          - generic [ref=e259]:
            - button "Environments 1" [ref=e260] [cursor=pointer]:
              - generic [ref=e263]: Environments
              - generic [ref=e264]: "1"
            - button "Add environment" [ref=e265] [cursor=pointer]
        - separator "Drag to resize" [ref=e268]
        - main [ref=e269]:
          - generic [ref=e271]:
            - generic [ref=e272]:
              - heading "Tests 3 Tests in this project" [level=1] [ref=e274]:
                - text: Tests
                - generic [ref=e279]: 3 Tests in this project
              - group "Filter by automation status" [ref=e280]:
                - generic [ref=e281]: Status
                - button "Manual-only 3" [ref=e282] [cursor=pointer]:
                  - text: Manual-only
                  - generic [ref=e286]: "3"
                - button "Automation candidate 0" [ref=e287] [cursor=pointer]:
                  - text: Automation candidate
                  - generic [ref=e290]: "0"
                - button "Automated 0" [ref=e291] [cursor=pointer]:
                  - text: Automated
                  - generic [ref=e295]: "0"
              - paragraph [ref=e296]: Filter with the tag box above. Click a Test to open its chain.
            - table [ref=e298]:
              - rowgroup [ref=e299]:
                - row [ref=e300]:
                  - columnheader "Select all Tests shown" [ref=e301]:
                    - checkbox "Select all Tests shown" [ref=e302] [cursor=pointer]
                  - columnheader "Name" [ref=e303]:
                    - button "Name" [ref=e304] [cursor=pointer]
                  - columnheader "Chain" [ref=e305]:
                    - button "Chain" [ref=e306] [cursor=pointer]
                  - columnheader "Tags" [ref=e307]
                  - columnheader "Created" [ref=e308]:
                    - button "Created" [ref=e309] [cursor=pointer]
              - rowgroup [ref=e312]:
                - row [ref=e313]:
                  - cell [ref=e314]:
                    - checkbox "Select Checkout declined card" [ref=e315] [cursor=pointer]
                  - cell [ref=e316]:
                    - link "Checkout declined card Manual-only" [ref=e317] [cursor=pointer]:
                      - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/tests/fd23bfdd-3501-4fed-ace9-cf2bd6e89584
                      - generic [ref=e322]: Checkout declined card
                      - generic [ref=e323]: Manual-only
                  - cell "1 ATC" [ref=e327]
                  - cell "—" [ref=e328]
                  - cell "2026-12-23" [ref=e329]
                - row [ref=e330]:
                  - cell [ref=e331]:
                    - checkbox "Select Login happy path" [ref=e332] [cursor=pointer]
                  - cell [ref=e333]:
                    - link "Login happy path Manual-only" [ref=e334] [cursor=pointer]:
                      - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/tests/afe51567-e76f-45e4-b386-999331c78ccb
                      - generic [ref=e339]: Login happy path
                      - generic [ref=e340]: Manual-only
                  - cell "1 ATC" [ref=e344]
                  - cell "—" [ref=e345]
                  - cell "2026-12-23" [ref=e346]
                - row [ref=e347]:
                  - cell [ref=e348]:
                    - checkbox "Select qa-w4-mxzpp98ofjai You can't hack the bandwidth without overriding the primary VGA panel!" [ref=e349] [cursor=pointer]
                  - cell [ref=e350]:
                    - link "qa-w4-mxzpp98ofjai You can't hack the bandwidth without overriding the primary VGA panel! Manual-only" [ref=e351] [cursor=pointer]:
                      - /url: /projects/qa-w4-mxzpp98ofjai-project-m17m/tests/20b169ad-470d-4f5f-8dc2-4815b6033284
                      - generic [ref=e356]: qa-w4-mxzpp98ofjai You can't hack the bandwidth without overriding the primary VGA panel!
                      - generic [ref=e357]: Manual-only
                  - cell "1 ATC" [ref=e361]
                  - cell "—" [ref=e362]
                  - cell "2026-12-23" [ref=e363]
  - region "Notifications alt+T"
  - alert [ref=e364]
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