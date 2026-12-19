# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/bk-2474/validateTagEntry.test.ts >> BK-2474: tag entry rules of the bulk bar >> BK-3047: should split on commas only, keep inner spaces and custom casing, lowercase reserved tags and de-duplicate by the Test rule, given five entries
- Location: tests/e2e/bk-2474/validateTagEntry.test.ts:75:3

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('tests-bulk-modal')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" getByTestId('tests-bulk-modal') with timeout 10000ms
  - waiting for getByTestId('tests-bulk-modal')
    24 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [ref=e1]:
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
      - button "QD qa-w4-mxty0c1up5lb-ws-dxup" [ref=e22] [cursor=pointer]:
        - generic [ref=e23]:
          - generic [ref=e24]: QD
          - generic [ref=e25]: qa-w4-mxty0c1up5lb-ws-dxup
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
          - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/metrics
        - link "Settings" [ref=e78] [cursor=pointer]:
          - /url: /settings
      - generic [ref=e83]: Pinned projects
      - link "QAW4 qa-w4-mxty0c1up5lb-project-eled" [ref=e86] [cursor=pointer]:
        - /url: /projects/qa-w4-mxty0c1up5lb-project-eled
        - generic [ref=e87]: QAW4
        - generic [ref=e88]: qa-w4-mxty0c1up5lb-project-eled
      - button "BA bk-auto-w4-owner-f40db1@olkiveneat.resend.app Owner" [ref=e91] [cursor=pointer]:
        - generic [ref=e92]: BA
        - generic [ref=e93]:
          - generic [ref=e94]: bk-auto-w4-owner-f40db1@olkiveneat.resend.app
          - generic [ref=e95]: Owner
    - generic [ref=e101]:
      - generic [ref=e102]:
        - generic [ref=e104]:
          - generic "qa-w4-mxty0c1up5lb-ws-dxup" [ref=e105]
          - generic [ref=e106]: /
          - generic "qa-w4-mxty0c1up5lb-project-eled" [ref=e107]
          - generic [ref=e108]: /
          - generic "Tests" [ref=e109]
        - generic [ref=e110]:
          - searchbox "Filter ATCs by name, ID, or tag" [ref=e112]
          - searchbox "Filter Tests by tag" [ref=e114]
          - link "New ATC" [ref=e115] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/atcs/new
          - link "New Test" [ref=e117] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/tests/new
      - generic [ref=e119]:
        - navigation "Project sections" [ref=e120]:
          - link "All ATCs" [ref=e121] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled
          - link "Tests" [ref=e124] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/tests
          - link "Test Runs" [ref=e128] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/runs
          - link "Bug Reports" [ref=e131] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/bugs
          - link "Metrics" [ref=e141] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/metrics
          - link "Traceability" [ref=e144] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/traceability
          - link "Milestones" [ref=e149] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/milestones
          - link "Test Plans" [ref=e152] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/plans
          - link "Settings" [ref=e156] [cursor=pointer]:
            - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/settings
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
                  - 'button "qa-w4-mxty0c1up5lb-module-qomz Most severe result: Pass 1" [ref=e209] [cursor=pointer]':
                    - generic [ref=e212]: qa-w4-mxty0c1up5lb-module-qomz
                    - 'img "Most severe result: Pass" [ref=e213]'
                    - generic [ref=e214]: "1"
                - generic [ref=e217]:
                  - button "Expand story" [ref=e218] [cursor=pointer]
                  - 'button "qa-w4-mxty0c1up5lb Try to index the HTTP panel, maybe it will parse the solid state firewall! Most severe result: Pass" [ref=e221] [cursor=pointer]':
                    - generic [ref=e225]: qa-w4-mxty0c1up5lb Try to index the HTTP panel, maybe it will parse the solid state firewall!
                    - 'img "Most severe result: Pass" [ref=e226]'
          - generic [ref=e227]:
            - button "Tests 2" [expanded] [ref=e228] [cursor=pointer]:
              - generic [ref=e231]: Tests
              - generic [ref=e232]: "2"
            - generic [ref=e233]:
              - link "Login happy path 1" [ref=e234] [cursor=pointer]:
                - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/tests/4b532915-5557-4aa2-88c8-260e0d4f052f
                - generic [ref=e239]: Login happy path
                - generic [ref=e240]: "1"
              - link "qa-w4-mxty0c1up5lb If we bypass the protocol, we can get to the API sensor through the haptic API hard drive! 1" [ref=e242] [cursor=pointer]:
                - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/tests/8f468090-7dcc-476a-94f4-0973b5e9ff23
                - generic [ref=e247]: qa-w4-mxty0c1up5lb If we bypass the protocol, we can get to the API sensor through the haptic API hard drive!
                - generic [ref=e248]: "1"
          - generic [ref=e251]:
            - button "Environments 1" [ref=e252] [cursor=pointer]:
              - generic [ref=e255]: Environments
              - generic [ref=e256]: "1"
            - button "Add environment" [ref=e257] [cursor=pointer]
        - separator "Drag to resize" [ref=e260]
        - main [ref=e261]:
          - generic [ref=e262]:
            - generic [ref=e263]:
              - generic [ref=e264]:
                - generic [ref=e265]:
                  - heading "Tests 2 Tests in this project" [level=1] [ref=e266]:
                    - text: Tests
                    - generic [ref=e271]: 2 Tests in this project
                  - generic [ref=e272]: 1 selected
                - group "Filter by automation status" [ref=e273]:
                  - generic [ref=e274]: Status
                  - button "Manual-only 2" [ref=e275] [cursor=pointer]:
                    - text: Manual-only
                    - generic [ref=e279]: "2"
                  - button "Automation candidate 0" [ref=e280] [cursor=pointer]:
                    - text: Automation candidate
                    - generic [ref=e283]: "0"
                  - button "Automated 0" [ref=e284] [cursor=pointer]:
                    - text: Automated
                    - generic [ref=e288]: "0"
                - paragraph [ref=e289]: Filter with the tag box above. Click a Test to open its chain.
              - region "Bulk edit the selected Tests" [ref=e291]:
                - generic [ref=e292]:
                  - generic [ref=e293]: Selected
                  - generic [ref=e294]: 1 Test
                - generic [ref=e295]:
                  - generic [ref=e296]: Action
                  - combobox "Action" [ref=e297]:
                    - option "Add tags" [selected]
                    - option "Remove tags"
                - generic [ref=e298]:
                  - generic [ref=e299]: Tags (comma separated)
                  - textbox "Tags (comma separated)" [ref=e300]:
                    - /placeholder: [redacted]
                    - text: [redacted]
                - generic [ref=e301]:
                  - button "Review change" [ref=e302] [cursor=pointer]
                  - button "Clear selection" [ref=e306] [cursor=pointer]
              - table [ref=e311]:
                - rowgroup [ref=e312]:
                  - row [ref=e313]:
                    - columnheader "Select all Tests shown" [ref=e314]:
                      - checkbox "Select all Tests shown" [checked=mixed] [ref=e315] [cursor=pointer]
                    - columnheader "Name" [ref=e316]:
                      - button "Name" [ref=e317] [cursor=pointer]
                    - columnheader "Chain" [ref=e318]:
                      - button "Chain" [ref=e319] [cursor=pointer]
                    - columnheader "Tags" [ref=e320]
                    - columnheader "Created" [ref=e321]:
                      - button "Created" [ref=e322] [cursor=pointer]
                - rowgroup [ref=e325]:
                  - row [ref=e326]:
                    - cell [ref=e327]:
                      - checkbox "Select Login happy path" [checked] [ref=e328] [cursor=pointer]
                    - cell [ref=e329]:
                      - link "Login happy path Manual-only" [ref=e330] [cursor=pointer]:
                        - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/tests/4b532915-5557-4aa2-88c8-260e0d4f052f
                        - generic [ref=e335]: Login happy path
                        - generic [ref=e336]: Manual-only
                    - cell "1 ATC" [ref=e340]
                    - cell "—" [ref=e341]
                    - cell "2026-12-19" [ref=e342]
                  - row [ref=e343]:
                    - cell [ref=e344]:
                      - checkbox "Select qa-w4-mxty0c1up5lb If we bypass the protocol, we can get to the API sensor through the haptic API hard drive!" [ref=e345] [cursor=pointer]
                    - cell [ref=e346]:
                      - link "qa-w4-mxty0c1up5lb If we bypass the protocol, we can get to the API sensor through the haptic API hard drive! Manual-only" [ref=e347] [cursor=pointer]:
                        - /url: /projects/qa-w4-mxty0c1up5lb-project-eled/tests/8f468090-7dcc-476a-94f4-0973b5e9ff23
                        - generic [ref=e352]: qa-w4-mxty0c1up5lb If we bypass the protocol, we can get to the API sensor through the haptic API hard drive!
                        - generic [ref=e353]: Manual-only
                    - cell "1 ATC" [ref=e357]
                    - cell "—" [ref=e358]
                    - cell "2026-12-19" [ref=e359]
            - dialog "Bulk edit Tests" [ref=e362]:
              - paragraph [ref=e364]: Add tags “Login”, “login” on 1 Test.
              - list [ref=e367]:
                - listitem [ref=e368]: 1 will change
                - listitem [ref=e369]: 0 already as requested (no write)
                - listitem [ref=e370]: 0 will be refused
              - paragraph [ref=e371]: A teammate’s edit while this runs can still refuse a Test.
              - generic [ref=e372]:
                - button "Apply to 1 Test" [ref=e373] [cursor=pointer]
                - button "Cancel" [active] [ref=e377] [cursor=pointer]
  - region "Notifications alt+T"
  - alert [ref=e378]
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
> 59  |     await expect(this.page.getByTestId('tests-bulk-modal')).toHaveCount(0);
      |                                                             ^ Error: expect(locator).toHaveCount(expected) failed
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
  100 |     await expect(list).toBeVisible();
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
```