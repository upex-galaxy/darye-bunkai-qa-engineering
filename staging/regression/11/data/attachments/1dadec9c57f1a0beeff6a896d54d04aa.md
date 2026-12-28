# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/bk-2474/previewBulkChange.test.ts >> BK-2474: confirmation preview of the bulk bar >> BK-3089: should classify every pair of mode, tag kind, Test state and hidden state as will change, already as requested or will be refused, given eight all-pairs rows
- Location: tests/e2e/bk-2474/previewBulkChange.test.ts:39:3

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
      - button "QQ qa-w4-my6v5eftxsqd-ws-qieb" [ref=e21] [cursor=pointer]:
        - generic [ref=e22]:
          - generic [ref=e23]: QQ
          - generic [ref=e24]: qa-w4-my6v5eftxsqd-ws-qieb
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
          - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/metrics
        - link "Settings" [ref=e77] [cursor=pointer]:
          - /url: /settings
      - generic [ref=e82]: Pinned projects
      - link "QAW4 qa-w4-my6v5eftxsqd-project-x2aj" [ref=e85] [cursor=pointer]:
        - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj
        - generic [ref=e86]: QAW4
        - generic [ref=e87]: qa-w4-my6v5eftxsqd-project-x2aj
      - button "BA bk-auto-w4-owner-f40db1@olkiveneat.resend.app Owner" [ref=e90] [cursor=pointer]:
        - generic [ref=e91]: BA
        - generic [ref=e92]:
          - generic [ref=e93]: bk-auto-w4-owner-f40db1@olkiveneat.resend.app
          - generic [ref=e94]: Owner
    - generic [ref=e100]:
      - generic [ref=e101]:
        - generic [ref=e103]:
          - generic "qa-w4-my6v5eftxsqd-ws-qieb" [ref=e104]
          - generic [ref=e105]: /
          - generic "qa-w4-my6v5eftxsqd-project-x2aj" [ref=e106]
          - generic [ref=e107]: /
          - generic "Tests" [ref=e108]
        - generic [ref=e109]:
          - searchbox "Filter ATCs by name, ID, or tag" [ref=e111]
          - searchbox "Filter Tests by tag" [ref=e113]
          - link "New ATC" [ref=e114] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/atcs/new
          - link "New Test" [ref=e116] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/new
      - generic [ref=e118]:
        - navigation "Project sections" [ref=e119]:
          - link "All ATCs" [ref=e120] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj
          - link "Tests" [ref=e123] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests
          - link "Test Runs" [ref=e127] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/runs
          - link "Bug Reports" [ref=e130] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/bugs
          - link "Metrics" [ref=e140] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/metrics
          - link "Traceability" [ref=e143] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/traceability
          - link "Milestones" [ref=e148] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/milestones
          - link "Test Plans" [ref=e151] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/plans
          - link "Settings" [ref=e155] [cursor=pointer]:
            - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/settings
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
                  - 'button "qa-w4-my6v5eftxsqd-module-dt6i Most severe result: Pass 1" [ref=e208] [cursor=pointer]':
                    - generic [ref=e211]: qa-w4-my6v5eftxsqd-module-dt6i
                    - 'img "Most severe result: Pass" [ref=e212]'
                    - generic [ref=e213]: "1"
                - generic [ref=e216]:
                  - button "Expand story" [ref=e217] [cursor=pointer]
                  - 'button "qa-w4-my6v5eftxsqd I''ll synthesize the neural PNG protocol, that should monitor the SSD driver! Most severe result: Pass" [ref=e220] [cursor=pointer]':
                    - generic [ref=e224]: qa-w4-my6v5eftxsqd I'll synthesize the neural PNG protocol, that should monitor the SSD driver!
                    - 'img "Most severe result: Pass" [ref=e225]'
          - generic [ref=e226]:
            - button "Tests 8" [expanded] [ref=e227] [cursor=pointer]:
              - generic [ref=e230]: Tests
              - generic [ref=e231]: "8"
            - generic [ref=e232]:
              - link "Guest checkout 1" [ref=e233] [cursor=pointer]:
                - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/3559c3bb-df64-42c0-b9b7-72462238d271
                - generic [ref=e238]: Guest checkout
                - generic [ref=e239]: "1"
              - link "Invoice export 1" [ref=e241] [cursor=pointer]:
                - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/6ac9a9a0-6d0b-4454-96e5-212010ec9b84
                - generic [ref=e246]: Invoice export
                - generic [ref=e247]: "1"
              - link "Order history paging 1" [ref=e249] [cursor=pointer]:
                - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/717e98c3-6a68-473a-89f3-bfed7153befa
                - generic [ref=e254]: Order history paging
                - generic [ref=e255]: "1"
              - link "Cart totals with coupon 1" [ref=e257] [cursor=pointer]:
                - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/eb9a87bc-4e66-44a2-b75d-02a427c911fd
                - generic [ref=e262]: Cart totals with coupon
                - generic [ref=e263]: "1"
              - link "Profile photo upload 1" [ref=e265] [cursor=pointer]:
                - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/739f1642-95c0-4b61-a815-a29d528e5a67
                - generic [ref=e270]: Profile photo upload
                - generic [ref=e271]: "1"
              - link "Wishlist share 1" [ref=e273] [cursor=pointer]:
                - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/0abc907c-fdc0-4903-a4b5-5aee779b912a
                - generic [ref=e278]: Wishlist share
                - generic [ref=e279]: "1"
              - link "Login happy path 1" [ref=e281] [cursor=pointer]:
                - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/cff83bcc-d54b-4bd9-b70a-bf7d948546a4
                - generic [ref=e286]: Login happy path
                - generic [ref=e287]: "1"
              - link "qa-w4-my6v5eftxsqd I'll compress the wireless AGP pixel, that should firewall the HTTP transmitter! 1" [ref=e289] [cursor=pointer]:
                - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/33d7032a-2e7a-4682-beaa-015e46a8f26f
                - generic [ref=e294]: qa-w4-my6v5eftxsqd I'll compress the wireless AGP pixel, that should firewall the HTTP transmitter!
                - generic [ref=e295]: "1"
          - generic [ref=e298]:
            - button "Environments 1" [ref=e299] [cursor=pointer]:
              - generic [ref=e302]: Environments
              - generic [ref=e303]: "1"
            - button "Add environment" [ref=e304] [cursor=pointer]
        - separator "Drag to resize" [ref=e307]
        - main [ref=e308]:
          - generic [ref=e310]:
            - generic [ref=e311]:
              - heading "Tests 8 Tests in this project" [level=1] [ref=e313]:
                - text: Tests
                - generic [ref=e318]: 8 Tests in this project
              - group "Filter by automation status" [ref=e319]:
                - generic [ref=e320]: Status
                - button "Manual-only 8" [ref=e321] [cursor=pointer]:
                  - text: Manual-only
                  - generic [ref=e325]: "8"
                - button "Automation candidate 0" [ref=e326] [cursor=pointer]:
                  - text: Automation candidate
                  - generic [ref=e329]: "0"
                - button "Automated 0" [ref=e330] [cursor=pointer]:
                  - text: Automated
                  - generic [ref=e334]: "0"
              - paragraph [ref=e335]: Filter with the tag box above. Click a Test to open its chain.
            - table [ref=e337]:
              - rowgroup [ref=e338]:
                - row [ref=e339]:
                  - columnheader "Select all Tests shown" [ref=e340]:
                    - checkbox "Select all Tests shown" [ref=e341] [cursor=pointer]
                  - columnheader "Name" [ref=e342]:
                    - button "Name" [ref=e343] [cursor=pointer]
                  - columnheader "Chain" [ref=e344]:
                    - button "Chain" [ref=e345] [cursor=pointer]
                  - columnheader "Tags" [ref=e346]
                  - columnheader "Created" [ref=e347]:
                    - button "Created" [ref=e348] [cursor=pointer]
              - rowgroup [ref=e351]:
                - row [ref=e352]:
                  - cell [ref=e353]:
                    - checkbox "Select Guest checkout" [ref=e354] [cursor=pointer]
                  - cell [ref=e355]:
                    - link [ref=e356] [cursor=pointer]:
                      - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/3559c3bb-df64-42c0-b9b7-72462238d271
                      - generic: Guest checkout
                      - generic [ref=e361]: Manual-only
                  - cell "1 ATC" [ref=e365]
                  - cell "api" [ref=e366]
                  - cell "2026-12-28" [ref=e369]
                - row [ref=e370]:
                  - cell [ref=e371]:
                    - checkbox "Select Invoice export" [ref=e372] [cursor=pointer]
                  - cell [ref=e373]:
                    - link [ref=e374] [cursor=pointer]:
                      - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/6ac9a9a0-6d0b-4454-96e5-212010ec9b84
                      - generic: Invoice export
                      - generic [ref=e379]: Manual-only
                  - cell "1 ATC" [ref=e383]
                  - cell "i01 i02 i03 i04 i05 i06 i07 i08 i09 i10 i11 i12 i13 i14 i15 i16 i17 i18 i19 i20" [ref=e384]:
                    - generic [ref=e385]:
                      - generic [ref=e386]: i01
                      - generic [ref=e387]: i02
                      - generic [ref=e388]: i03
                      - generic [ref=e389]: i04
                      - generic [ref=e390]: i05
                      - generic [ref=e391]: i06
                      - generic [ref=e392]: i07
                      - generic [ref=e393]: i08
                      - generic [ref=e394]: i09
                      - generic [ref=e395]: i10
                      - generic [ref=e396]: i11
                      - generic [ref=e397]: i12
                      - generic [ref=e398]: i13
                      - generic [ref=e399]: i14
                      - generic [ref=e400]: i15
                      - generic [ref=e401]: i16
                      - generic [ref=e402]: i17
                      - generic [ref=e403]: i18
                      - generic [ref=e404]: i19
                      - generic [ref=e405]: i20
                  - cell "2026-12-28" [ref=e406]
                - row [ref=e407]:
                  - cell [ref=e408]:
                    - checkbox "Select Order history paging" [ref=e409] [cursor=pointer]
                  - cell [ref=e410]:
                    - link [ref=e411] [cursor=pointer]:
                      - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/717e98c3-6a68-473a-89f3-bfed7153befa
                      - generic: Order history paging
                      - generic [ref=e416]: Manual-only
                  - cell "1 ATC" [ref=e420]
                  - cell "p01 p02 p03 p04 p05 p06 p07 p08 p09 p10 p11 p12 p13 p14 p15 p16 p17 p18 p19" [ref=e421]:
                    - generic [ref=e422]:
                      - generic [ref=e423]: p01
                      - generic [ref=e424]: p02
                      - generic [ref=e425]: p03
                      - generic [ref=e426]: p04
                      - generic [ref=e427]: p05
                      - generic [ref=e428]: p06
                      - generic [ref=e429]: p07
                      - generic [ref=e430]: p08
                      - generic [ref=e431]: p09
                      - generic [ref=e432]: p10
                      - generic [ref=e433]: p11
                      - generic [ref=e434]: p12
                      - generic [ref=e435]: p13
                      - generic [ref=e436]: p14
                      - generic [ref=e437]: p15
                      - generic [ref=e438]: p16
                      - generic [ref=e439]: p17
                      - generic [ref=e440]: p18
                      - generic [ref=e441]: p19
                  - cell "2026-12-28" [ref=e442]
                - row [ref=e443]:
                  - cell [ref=e444]:
                    - checkbox "Select Cart totals with coupon" [ref=e445] [cursor=pointer]
                  - cell [ref=e446]:
                    - link [ref=e447] [cursor=pointer]:
                      - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/eb9a87bc-4e66-44a2-b75d-02a427c911fd
                      - generic: Cart totals with coupon
                      - generic [ref=e452]: Manual-only
                  - cell "1 ATC" [ref=e456]
                  - cell "smoke" [ref=e457]
                  - cell "2026-12-28" [ref=e460]
                - row [ref=e461]:
                  - cell [ref=e462]:
                    - checkbox "Select Profile photo upload" [ref=e463] [cursor=pointer]
                  - cell [ref=e464]:
                    - link [ref=e465] [cursor=pointer]:
                      - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/739f1642-95c0-4b61-a815-a29d528e5a67
                      - generic: Profile photo upload
                      - generic [ref=e470]: Manual-only
                  - cell "1 ATC" [ref=e474]
                  - cell "Login" [ref=e475]
                  - cell "2026-12-28" [ref=e478]
                - row [ref=e479]:
                  - cell [ref=e480]:
                    - checkbox "Select Wishlist share" [ref=e481] [cursor=pointer]
                  - cell [ref=e482]:
                    - link [ref=e483] [cursor=pointer]:
                      - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/0abc907c-fdc0-4903-a4b5-5aee779b912a
                      - generic: Wishlist share
                      - generic [ref=e488]: Manual-only
                  - cell "1 ATC" [ref=e492]
                  - cell "—" [ref=e493]
                  - cell "2026-12-28" [ref=e494]
                - row [ref=e495]:
                  - cell [ref=e496]:
                    - checkbox "Select Login happy path" [ref=e497] [cursor=pointer]
                  - cell [ref=e498]:
                    - link [ref=e499] [cursor=pointer]:
                      - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/cff83bcc-d54b-4bd9-b70a-bf7d948546a4
                      - generic: Login happy path
                      - generic [ref=e504]: Manual-only
                  - cell "1 ATC" [ref=e508]
                  - cell "—" [ref=e509]
                  - cell "2026-12-28" [ref=e510]
                - row [ref=e511]:
                  - cell [ref=e512]:
                    - checkbox "Select qa-w4-my6v5eftxsqd I'll compress the wireless AGP pixel, that should firewall the HTTP transmitter!" [ref=e513] [cursor=pointer]
                  - cell [ref=e514]:
                    - link [ref=e515] [cursor=pointer]:
                      - /url: /projects/qa-w4-my6v5eftxsqd-project-x2aj/tests/33d7032a-2e7a-4682-beaa-015e46a8f26f
                      - generic: qa-w4-my6v5eftxsqd I'll compress the wireless AGP pixel, that should firewall the HTTP transmitter!
                      - generic [ref=e520]: Manual-only
                  - cell "1 ATC" [ref=e524]
                  - cell "—" [ref=e525]
                  - cell "2026-12-28" [ref=e526]
  - region "Notifications alt+T"
  - alert [ref=e527]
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