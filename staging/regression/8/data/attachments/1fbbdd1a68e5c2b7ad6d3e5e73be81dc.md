# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/bk-2474/previewBulkChange.test.ts >> BK-2474: confirmation preview of the bulk bar >> BK-3089: should classify every pair of mode, tag kind, Test state and hidden state as will change, already as requested or will be refused, given eight all-pairs rows
- Location: tests/e2e/bk-2474/previewBulkChange.test.ts:39:3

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
      - button "QK qa-w4-my2k8caa9s4c-ws-k1f5" [ref=e22] [cursor=pointer]:
        - generic [ref=e23]:
          - generic [ref=e24]: QK
          - generic [ref=e25]: qa-w4-my2k8caa9s4c-ws-k1f5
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
          - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/metrics
        - link "Settings" [ref=e78] [cursor=pointer]:
          - /url: /settings
      - generic [ref=e83]: Pinned projects
      - link "QAW4 qa-w4-my2k8caa9s4c-project-6lcx" [ref=e86] [cursor=pointer]:
        - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx
        - generic [ref=e87]: QAW4
        - generic [ref=e88]: qa-w4-my2k8caa9s4c-project-6lcx
      - button "BA bk-auto-w4-owner-f40db1@olkiveneat.resend.app Owner" [ref=e91] [cursor=pointer]:
        - generic [ref=e92]: BA
        - generic [ref=e93]:
          - generic [ref=e94]: bk-auto-w4-owner-f40db1@olkiveneat.resend.app
          - generic [ref=e95]: Owner
    - generic [ref=e101]:
      - generic [ref=e102]:
        - generic [ref=e104]:
          - generic "qa-w4-my2k8caa9s4c-ws-k1f5" [ref=e105]
          - generic [ref=e106]: /
          - generic "qa-w4-my2k8caa9s4c-project-6lcx" [ref=e107]
          - generic [ref=e108]: /
          - generic "Tests" [ref=e109]
        - generic [ref=e110]:
          - searchbox "Filter ATCs by name, ID, or tag" [ref=e112]
          - searchbox "Filter Tests by tag" [ref=e114]
          - link "New ATC" [ref=e115] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/atcs/new
          - link "New Test" [ref=e117] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/new
      - generic [ref=e119]:
        - navigation "Project sections" [ref=e120]:
          - link "All ATCs" [ref=e121] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx
          - link "Tests" [ref=e124] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests
          - link "Test Runs" [ref=e128] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/runs
          - link "Bug Reports" [ref=e131] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/bugs
          - link "Metrics" [ref=e141] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/metrics
          - link "Traceability" [ref=e144] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/traceability
          - link "Milestones" [ref=e149] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/milestones
          - link "Test Plans" [ref=e152] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/plans
          - link "Settings" [ref=e156] [cursor=pointer]:
            - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/settings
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
                  - 'button "qa-w4-my2k8caa9s4c-module-hk8v Most severe result: Pass 1" [ref=e209] [cursor=pointer]':
                    - generic [ref=e212]: qa-w4-my2k8caa9s4c-module-hk8v
                    - 'img "Most severe result: Pass" [ref=e213]'
                    - generic [ref=e214]: "1"
                - generic [ref=e217]:
                  - button "Expand story" [ref=e218] [cursor=pointer]
                  - 'button "qa-w4-my2k8caa9s4c If we calculate the capacitor, we can get to the DNS alarm through the mobile HDD bandwidth! Most severe result: Pass" [ref=e221] [cursor=pointer]':
                    - generic [ref=e225]: qa-w4-my2k8caa9s4c If we calculate the capacitor, we can get to the DNS alarm through the mobile HDD bandwidth!
                    - 'img "Most severe result: Pass" [ref=e226]'
          - generic [ref=e227]:
            - button "Tests 8" [expanded] [ref=e228] [cursor=pointer]:
              - generic [ref=e231]: Tests
              - generic [ref=e232]: "8"
            - generic [ref=e233]:
              - link "Guest checkout 1" [ref=e234] [cursor=pointer]:
                - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/e77d2717-2453-4248-b1f6-58d417cf0ef6
                - generic [ref=e239]: Guest checkout
                - generic [ref=e240]: "1"
              - link "Invoice export 1" [ref=e242] [cursor=pointer]:
                - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/dabe56b4-cfce-4360-8f25-272617836eb4
                - generic [ref=e247]: Invoice export
                - generic [ref=e248]: "1"
              - link "Order history paging 1" [ref=e250] [cursor=pointer]:
                - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/012b32b3-35dd-47a1-a6eb-01e79750cb4c
                - generic [ref=e255]: Order history paging
                - generic [ref=e256]: "1"
              - link "Cart totals with coupon 1" [ref=e258] [cursor=pointer]:
                - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/6619efa9-c5e6-49ac-b734-26778d0fd893
                - generic [ref=e263]: Cart totals with coupon
                - generic [ref=e264]: "1"
              - link "Profile photo upload 1" [ref=e266] [cursor=pointer]:
                - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/1c209f6e-db04-419c-b71a-0f30fbf2f65c
                - generic [ref=e271]: Profile photo upload
                - generic [ref=e272]: "1"
              - link "Wishlist share 1" [ref=e274] [cursor=pointer]:
                - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/177565e8-e7b5-4e68-9fd4-fc58700cc6d2
                - generic [ref=e279]: Wishlist share
                - generic [ref=e280]: "1"
              - link "Login happy path 1" [ref=e282] [cursor=pointer]:
                - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/2e214a08-92e5-4694-84aa-93e03fa3c71a
                - generic [ref=e287]: Login happy path
                - generic [ref=e288]: "1"
              - link "qa-w4-my2k8caa9s4c compressing the program won't do anything, we need to reboot the redundant COM microchip! 1" [ref=e290] [cursor=pointer]:
                - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/fe57963d-ab76-4a2c-b5e3-6f145f950b50
                - generic [ref=e295]: qa-w4-my2k8caa9s4c compressing the program won't do anything, we need to reboot the redundant COM microchip!
                - generic [ref=e296]: "1"
          - generic [ref=e299]:
            - button "Environments 1" [ref=e300] [cursor=pointer]:
              - generic [ref=e303]: Environments
              - generic [ref=e304]: "1"
            - button "Add environment" [ref=e305] [cursor=pointer]
        - separator "Drag to resize" [ref=e308]
        - main [ref=e309]:
          - generic [ref=e310]:
            - generic [ref=e311]:
              - generic [ref=e312]:
                - generic [ref=e313]:
                  - heading "Tests 8 Tests in this project" [level=1] [ref=e314]:
                    - text: Tests
                    - generic [ref=e319]: 8 Tests in this project
                  - generic [ref=e320]: 1 selected
                - group "Filter by automation status" [ref=e321]:
                  - generic [ref=e322]: Status
                  - button "Manual-only 8" [ref=e323] [cursor=pointer]:
                    - text: Manual-only
                    - generic [ref=e327]: "8"
                  - button "Automation candidate 0" [ref=e328] [cursor=pointer]:
                    - text: Automation candidate
                    - generic [ref=e331]: "0"
                  - button "Automated 0" [ref=e332] [cursor=pointer]:
                    - text: Automated
                    - generic [ref=e336]: "0"
                - paragraph [ref=e337]: Filter with the tag box above. Click a Test to open its chain.
              - region "Bulk edit the selected Tests" [ref=e339]:
                - generic [ref=e340]:
                  - generic [ref=e341]: Selected
                  - generic [ref=e342]: 1 Test
                - generic [ref=e343]:
                  - generic [ref=e344]: Action
                  - combobox "Action" [ref=e345]:
                    - option "Add tags" [selected]
                    - option "Remove tags"
                - generic [ref=e346]:
                  - generic [ref=e347]: Tags (comma separated)
                  - textbox "Tags (comma separated)" [ref=e348]:
                    - /placeholder: [redacted]
                    - text: [redacted]
                - generic [ref=e349]:
                  - button "Review change" [ref=e350] [cursor=pointer]
                  - button "Clear selection" [ref=e354] [cursor=pointer]
              - table [ref=e359]:
                - rowgroup [ref=e360]:
                  - row [ref=e361]:
                    - columnheader "Select all Tests shown" [ref=e362]:
                      - checkbox "Select all Tests shown" [checked=mixed] [ref=e363] [cursor=pointer]
                    - columnheader "Name" [ref=e364]:
                      - button "Name" [ref=e365] [cursor=pointer]
                    - columnheader "Chain" [ref=e366]:
                      - button "Chain" [ref=e367] [cursor=pointer]
                    - columnheader "Tags" [ref=e368]
                    - columnheader "Created" [ref=e369]:
                      - button "Created" [ref=e370] [cursor=pointer]
                - rowgroup [ref=e373]:
                  - row [ref=e374]:
                    - cell [ref=e375]:
                      - checkbox "Select Guest checkout" [ref=e376] [cursor=pointer]
                    - cell [ref=e377]:
                      - link [ref=e378] [cursor=pointer]:
                        - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/e77d2717-2453-4248-b1f6-58d417cf0ef6
                        - generic: Guest checkout
                        - generic [ref=e383]: Manual-only
                    - cell "1 ATC" [ref=e387]
                    - cell "api" [ref=e388]
                    - cell "2026-12-25" [ref=e391]
                  - row [ref=e392]:
                    - cell [ref=e393]:
                      - checkbox "Select Invoice export" [ref=e394] [cursor=pointer]
                    - cell [ref=e395]:
                      - link [ref=e396] [cursor=pointer]:
                        - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/dabe56b4-cfce-4360-8f25-272617836eb4
                        - generic: Invoice export
                        - generic [ref=e401]: Manual-only
                    - cell "1 ATC" [ref=e405]
                    - cell "i01 i02 i03 i04 i05 i06 i07 i08 i09 i10 i11 i12 i13 i14 i15 i16 i17 i18 i19 i20" [ref=e406]:
                      - generic [ref=e407]:
                        - generic [ref=e408]: i01
                        - generic [ref=e409]: i02
                        - generic [ref=e410]: i03
                        - generic [ref=e411]: i04
                        - generic [ref=e412]: i05
                        - generic [ref=e413]: i06
                        - generic [ref=e414]: i07
                        - generic [ref=e415]: i08
                        - generic [ref=e416]: i09
                        - generic [ref=e417]: i10
                        - generic [ref=e418]: i11
                        - generic [ref=e419]: i12
                        - generic [ref=e420]: i13
                        - generic [ref=e421]: i14
                        - generic [ref=e422]: i15
                        - generic [ref=e423]: i16
                        - generic [ref=e424]: i17
                        - generic [ref=e425]: i18
                        - generic [ref=e426]: i19
                        - generic [ref=e427]: i20
                    - cell "2026-12-25" [ref=e428]
                  - row [ref=e429]:
                    - cell [ref=e430]:
                      - checkbox "Select Order history paging" [ref=e431] [cursor=pointer]
                    - cell [ref=e432]:
                      - link [ref=e433] [cursor=pointer]:
                        - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/012b32b3-35dd-47a1-a6eb-01e79750cb4c
                        - generic: Order history paging
                        - generic [ref=e438]: Manual-only
                    - cell "1 ATC" [ref=e442]
                    - cell "p01 p02 p03 p04 p05 p06 p07 p08 p09 p10 p11 p12 p13 p14 p15 p16 p17 p18 p19" [ref=e443]:
                      - generic [ref=e444]:
                        - generic [ref=e445]: p01
                        - generic [ref=e446]: p02
                        - generic [ref=e447]: p03
                        - generic [ref=e448]: p04
                        - generic [ref=e449]: p05
                        - generic [ref=e450]: p06
                        - generic [ref=e451]: p07
                        - generic [ref=e452]: p08
                        - generic [ref=e453]: p09
                        - generic [ref=e454]: p10
                        - generic [ref=e455]: p11
                        - generic [ref=e456]: p12
                        - generic [ref=e457]: p13
                        - generic [ref=e458]: p14
                        - generic [ref=e459]: p15
                        - generic [ref=e460]: p16
                        - generic [ref=e461]: p17
                        - generic [ref=e462]: p18
                        - generic [ref=e463]: p19
                    - cell "2026-12-25" [ref=e464]
                  - row [ref=e465]:
                    - cell [ref=e466]:
                      - checkbox "Select Cart totals with coupon" [ref=e467] [cursor=pointer]
                    - cell [ref=e468]:
                      - link [ref=e469] [cursor=pointer]:
                        - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/6619efa9-c5e6-49ac-b734-26778d0fd893
                        - generic: Cart totals with coupon
                        - generic [ref=e474]: Manual-only
                    - cell "1 ATC" [ref=e478]
                    - cell "smoke" [ref=e479]
                    - cell "2026-12-25" [ref=e482]
                  - row [ref=e483]:
                    - cell [ref=e484]:
                      - checkbox "Select Profile photo upload" [ref=e485] [cursor=pointer]
                    - cell [ref=e486]:
                      - link [ref=e487] [cursor=pointer]:
                        - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/1c209f6e-db04-419c-b71a-0f30fbf2f65c
                        - generic: Profile photo upload
                        - generic [ref=e492]: Manual-only
                    - cell "1 ATC" [ref=e496]
                    - cell "Login" [ref=e497]
                    - cell "2026-12-25" [ref=e500]
                  - row [ref=e501]:
                    - cell [ref=e502]:
                      - checkbox "Select Wishlist share" [ref=e503] [cursor=pointer]
                    - cell [ref=e504]:
                      - link [ref=e505] [cursor=pointer]:
                        - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/177565e8-e7b5-4e68-9fd4-fc58700cc6d2
                        - generic: Wishlist share
                        - generic [ref=e510]: Manual-only
                    - cell "1 ATC" [ref=e514]
                    - cell "—" [ref=e515]
                    - cell "2026-12-25" [ref=e516]
                  - row [ref=e517]:
                    - cell [ref=e518]:
                      - checkbox "Select Login happy path" [checked] [ref=e519] [cursor=pointer]
                    - cell [ref=e520]:
                      - link [ref=e521] [cursor=pointer]:
                        - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/2e214a08-92e5-4694-84aa-93e03fa3c71a
                        - generic: Login happy path
                        - generic [ref=e526]: Manual-only
                    - cell "1 ATC" [ref=e530]
                    - cell "—" [ref=e531]
                    - cell "2026-12-25" [ref=e532]
                  - row [ref=e533]:
                    - cell [ref=e534]:
                      - checkbox "Select qa-w4-my2k8caa9s4c compressing the program won't do anything, we need to reboot the redundant COM microchip!" [ref=e535] [cursor=pointer]
                    - cell [ref=e536]:
                      - link [ref=e537] [cursor=pointer]:
                        - /url: /projects/qa-w4-my2k8caa9s4c-project-6lcx/tests/fe57963d-ab76-4a2c-b5e3-6f145f950b50
                        - generic: qa-w4-my2k8caa9s4c compressing the program won't do anything, we need to reboot the redundant COM microchip!
                        - generic [ref=e542]: Manual-only
                    - cell "1 ATC" [ref=e546]
                    - cell "—" [ref=e547]
                    - cell "2026-12-25" [ref=e548]
            - dialog "Bulk edit Tests" [ref=e551]:
              - paragraph [ref=e553]: Add tag “smoke” on 1 Test.
              - list [ref=e556]:
                - listitem [ref=e557]: 1 will change
                - listitem [ref=e558]: 0 already as requested (no write)
                - listitem [ref=e559]: 0 will be refused
              - paragraph [ref=e560]: A teammate’s edit while this runs can still refuse a Test.
              - generic [ref=e561]:
                - button "Apply to 1 Test" [ref=e562] [cursor=pointer]
                - button "Cancel" [active] [ref=e566] [cursor=pointer]
  - region "Notifications alt+T"
  - alert [ref=e567]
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