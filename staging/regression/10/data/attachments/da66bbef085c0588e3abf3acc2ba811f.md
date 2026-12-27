# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/bk-2487/pickUserStory.test.ts >> BK-2487: pick a User Story on the Traceability page >> BK-2729: should leave no trace of the previous chain in the header, counts, criteria cards and Export snapshot
- Location: tests/e2e/bk-2487/pickUserStory.test.ts:61:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('traceability-ac-34f19cde-36b0-4f01-b053-c36513a00b70')
Expected: visible
Error: strict mode violation: getByTestId('traceability-ac-34f19cde-36b0-4f01-b053-c36513a00b70') resolved to 2 elements:
    1) <div data-testid="traceability-ac-34f19cde-36b0-4f01-b053-c36513a00b70" class="rounded-3 border border-stroke-2 bg-surface-2 shadow-card overflow-hidden">…</div> aka getByRole('main').getByTestId('traceability-ac-34f19cde-36b0-4f01-b053-c36513a00b70')
    2) <div data-testid="traceability-ac-34f19cde-36b0-4f01-b053-c36513a00b70" class="rounded-3 border border-stroke-2 bg-surface-2 shadow-card overflow-hidden">…</div> aka getByTestId('traceability-ac-34f19cde-36b0-4f01-b053-c36513a00b70').nth(1)

Call log:
  - Expect "toBeVisible" getByTestId('traceability-ac-34f19cde-36b0-4f01-b053-c36513a00b70') with timeout 10000ms
  - waiting for getByTestId('traceability-ac-34f19cde-36b0-4f01-b053-c36513a00b70')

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
          - button "Notifications, 2 unread" [ref=e14] [cursor=pointer]:
            - generic [ref=e18]: "2"
          - link "New project" [ref=e19] [cursor=pointer]:
            - /url: /projects/new
      - button "QH qa-w4-my5en6zrl5vx-ws-host" [ref=e22] [cursor=pointer]:
        - generic [ref=e23]:
          - generic [ref=e24]: QH
          - generic [ref=e25]: qa-w4-my5en6zrl5vx-ws-host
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
        - link "ATC Library 3" [ref=e52] [cursor=pointer]:
          - /url: /atcs
          - generic [ref=e53]: ATC Library
          - generic [ref=e56]: "3"
        - link "Test Runs 2" [ref=e57] [cursor=pointer]:
          - /url: /runs
          - generic [ref=e58]: Test Runs
          - generic [ref=e61]: "2"
        - link "Bug Reports 0" [ref=e62] [cursor=pointer]:
          - /url: /bugs
          - generic [ref=e63]: Bug Reports
          - generic [ref=e73]: "0"
        - link "Metrics" [ref=e74] [cursor=pointer]:
          - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/metrics
        - link "Settings" [ref=e78] [cursor=pointer]:
          - /url: /settings
      - generic [ref=e83]: Pinned projects
      - link "QAW4 qa-w4-my5en6zrl5vx-project-lagq" [ref=e86] [cursor=pointer]:
        - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq
        - generic [ref=e87]: QAW4
        - generic [ref=e88]: qa-w4-my5en6zrl5vx-project-lagq
      - button "BA bk-auto-w4-owner-f40db1@olkiveneat.resend.app Owner" [ref=e91] [cursor=pointer]:
        - generic [ref=e92]: BA
        - generic [ref=e93]:
          - generic [ref=e94]: bk-auto-w4-owner-f40db1@olkiveneat.resend.app
          - generic [ref=e95]: Owner
    - generic [ref=e101]:
      - generic [ref=e102]:
        - generic [ref=e104]:
          - generic "qa-w4-my5en6zrl5vx-ws-host" [ref=e105]
          - generic [ref=e106]: /
          - generic "qa-w4-my5en6zrl5vx-project-lagq" [ref=e107]
          - generic [ref=e108]: /
          - generic "Traceability" [ref=e109]
        - generic [ref=e110]:
          - searchbox "Filter ATCs by name, ID, or tag" [ref=e112]
          - searchbox "Filter Tests by tag" [ref=e114]
          - link "New ATC" [ref=e115] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/atcs/new
          - link "New Test" [ref=e117] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/tests/new
      - generic [ref=e119]:
        - navigation "Project sections" [ref=e120]:
          - link "All ATCs" [ref=e121] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq
          - link "Tests" [ref=e124] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/tests
          - link "Test Runs" [ref=e128] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/runs
          - link "Bug Reports" [ref=e131] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/bugs
          - link "Metrics" [ref=e141] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/metrics
          - link "Traceability" [ref=e144] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/traceability
          - link "Milestones" [ref=e149] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/milestones
          - link "Test Plans" [ref=e152] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/plans
          - link "Settings" [ref=e156] [cursor=pointer]:
            - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/settings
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
              - button "all 3" [pressed] [ref=e191] [cursor=pointer]:
                - text: all
                - generic [ref=e192]: "3"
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
                  - 'button "Checkout Most severe result: Pass 3" [ref=e209] [cursor=pointer]':
                    - generic [ref=e212]: Checkout
                    - 'img "Most severe result: Pass" [ref=e213]'
                    - generic [ref=e214]: "3"
                - generic [ref=e215]:
                  - generic [ref=e217]:
                    - button "Expand story" [ref=e218] [cursor=pointer]
                    - 'button "US-104 Password reset Most severe result: Pass" [ref=e221] [cursor=pointer]':
                      - generic [ref=e225]: US-104
                      - generic [ref=e226]: Password reset
                      - 'img "Most severe result: Pass" [ref=e227]'
                  - generic [ref=e229]:
                    - button "Expand story" [ref=e230] [cursor=pointer]
                    - 'button "US-118 Cart totals Most severe result: Pass" [ref=e233] [cursor=pointer]':
                      - generic [ref=e237]: US-118
                      - generic [ref=e238]: Cart totals
                      - 'img "Most severe result: Pass" [ref=e239]'
              - generic [ref=e240]:
                - generic [ref=e241]:
                  - button "Collapse module" [expanded] [ref=e242] [cursor=pointer]
                  - button "Search 0" [ref=e245] [cursor=pointer]:
                    - generic [ref=e248]: Search
                    - generic [ref=e249]: "0"
                - generic [ref=e250]:
                  - generic [ref=e252]:
                    - button [disabled] [ref=e253]
                    - button "US-127 Weekly digests" [ref=e254] [cursor=pointer]:
                      - generic [ref=e258]: US-127
                      - generic [ref=e259]: Weekly digests
                  - generic [ref=e261]:
                    - button [disabled] [ref=e262]
                    - button "Saved cards" [ref=e263] [cursor=pointer]
          - generic [ref=e268]:
            - button "Tests 2" [expanded] [ref=e269] [cursor=pointer]:
              - generic [ref=e272]: Tests
              - generic [ref=e273]: "2"
            - generic [ref=e274]:
              - link "qa-w4-my5en6zrl5vx Cart totals test 2" [ref=e275] [cursor=pointer]:
                - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/tests/66c9998d-e6ab-4aab-9872-fd85899ea9b2
                - generic [ref=e280]: qa-w4-my5en6zrl5vx Cart totals test
                - generic [ref=e281]: "2"
              - link "qa-w4-my5en6zrl5vx Password reset test 1" [ref=e283] [cursor=pointer]:
                - /url: /projects/qa-w4-my5en6zrl5vx-project-lagq/tests/7956120e-19f7-4918-b940-2e13fd9df677
                - generic [ref=e288]: qa-w4-my5en6zrl5vx Password reset test
                - generic [ref=e289]: "1"
          - generic [ref=e292]:
            - button "Environments 1" [ref=e293] [cursor=pointer]:
              - generic [ref=e296]: Environments
              - generic [ref=e297]: "1"
            - button "Add environment" [ref=e298] [cursor=pointer]
        - separator "Drag to resize" [ref=e301]
        - main [ref=e302]:
          - generic [ref=e305]:
            - generic [ref=e306]:
              - generic [ref=e307]: User story
              - combobox "User story" [ref=e308]:
                - option "Choose a user story" [disabled]
                - option "US-104 Password reset" [selected]
                - option "US-118 Cart totals"
                - option "US-127 Weekly digests"
                - option "Saved cards"
            - generic [ref=e311]:
              - generic [ref=e313]:
                - generic [ref=e314]: Password reset
                - generic [ref=e315]: 1 ACs · 1 ATCs · 1 tests · 1 runs · 0 defects
                - button "Export snapshot" [ref=e316] [cursor=pointer]
              - generic [ref=e321]:
                - generic [ref=e322]:
                  - generic [ref=e323]: Result
                  - group "Result" [ref=e324]:
                    - button "Pass" [ref=e325] [cursor=pointer]
                    - button "Fail" [ref=e327] [cursor=pointer]
                    - button "Blocked" [ref=e329] [cursor=pointer]
                    - button "Skipped" [ref=e331] [cursor=pointer]
                    - button "Aborted" [ref=e333] [cursor=pointer]
                    - button "Running" [ref=e335] [cursor=pointer]
                - generic [ref=e337]:
                  - generic [ref=e338]: Module
                  - combobox "Module" [ref=e339]:
                    - option "All modules" [selected]
                    - option "Checkout"
                - generic [ref=e340]:
                  - generic [ref=e341]: Latest run between
                  - group "Latest run between" [ref=e342]:
                    - textbox "From date" [ref=e343]
                    - generic [ref=e344]: to
                    - textbox "To date" [ref=e345]
                - generic [ref=e346]:
                  - button "Saved views" [ref=e348] [cursor=pointer]
                  - generic [ref=e351]: 1 chain entries
              - generic [ref=e352]:
                - generic [ref=e353]:
                  - generic [ref=e354]: Reset link expires after first use
                  - generic [ref=e355]: 1 ATC
                - generic [ref=e357]:
                  - generic [ref=e358]: ATC · layer
                  - generic [ref=e359]: Test
                  - generic [ref=e360]: Latest run
                  - generic [ref=e361]: Defects
                - generic [ref=e363]:
                  - generic [ref=e364]:
                    - generic [ref=e365]:
                      - generic [ref=e366]: checkout/atc-5d46346a
                      - generic [ref=e367]: API
                    - generic [ref=e368]: qa-w4-my5en6zrl5vx You can't copy the bus without generating the auxiliary API system!
                  - generic [ref=e369]: qa-w4-my5en6zrl5vx Password reset test
                  - generic [ref=e372]: Pass
                  - generic [ref=e374]: None linked
  - region "Notifications alt+T"
  - alert [ref=e375]
```

# Test source

```ts
  1   | import type { SeededStory, StoryKey } from '@data/BK-2487';
  2   | import type { Locator } from '@playwright/test';
  3   | import type { TestContextOptions } from '@TestContext';
  4   | 
  5   | import { randomUUID } from 'node:crypto';
  6   | import { readFile } from 'node:fs/promises';
  7   | import { chainCountsText, NO_STORY_SELECTED, seededTestTitle, STORIES } from '@data/BK-2487';
  8   | import { expect } from '@playwright/test';
  9   | import { UiBase } from '@ui/UiBase';
  10  | import { atc, step } from '@utils/decorators';
  11  | 
  12  | const CHAIN_FILTER_KEYS = ['result', 'module', 'from', 'to', 'scope'];
  13  | const QUICK_PICK_DELAY_MS = 1500;
  14  | 
  15  | interface RecoveryRow {
  16  |   storyId: string
  17  |   name: string
  18  |   title: string
  19  | }
  20  | 
  21  | interface BadValueCase {
  22  |   query: string
  23  |   outcome: 'not-found' | 'picker'
  24  | }
  25  | 
  26  | export class TraceabilityPage extends UiBase {
  27  |   constructor(options: TestContextOptions) {
  28  |     super(options);
  29  |   }
  30  | 
  31  |   get picker(): Locator {
  32  |     return this.page.getByTestId('traceability-story-picker');
  33  |   }
  34  | 
  35  |   get chainView(): Locator {
  36  |     return this.page.getByTestId('traceability-chain-view');
  37  |   }
  38  | 
  39  |   get storyHead(): Locator {
  40  |     return this.page.getByRole('main').getByTestId('traceability-story-head');
  41  |   }
  42  | 
  43  |   get noStorySelected(): Locator {
  44  |     return this.page.getByTestId('traceability-no-story-selected');
  45  |   }
  46  | 
  47  |   get notFound(): Locator {
  48  |     return this.page.getByTestId('workbench-not-found');
  49  |   }
  50  | 
  51  |   private get addressParams(): URLSearchParams {
  52  |     return new URL(this.page.url()).searchParams;
  53  |   }
  54  | 
  55  |   private traceabilityUrl(projectSlug: string, query = ''): string {
  56  |     return this.buildUrl(`/projects/${projectSlug}/traceability${query ? `?${query}` : ''}`);
  57  |   }
  58  | 
  59  |   private async expectChainOf(story: SeededStory, key: StoryKey): Promise<void> {
  60  |     await expect(this.storyHead).toContainText(STORIES[key].title);
  61  |     await expect(this.storyHead).toContainText(chainCountsText(key));
  62  |     await expect(this.picker).toHaveValue(story.id);
  63  |     for (const criterionId of story.criterionIds) {
> 64  |       await expect(this.page.getByTestId(`traceability-ac-${criterionId}`)).toBeVisible();
      |                                                                             ^ Error: expect(locator).toBeVisible() failed
  65  |     }
  66  |   }
  67  | 
  68  |   @step
  69  |   async activateWorkspace(workspaceId: string): Promise<void> {
  70  |     const response = await this.page.request.post(this.buildUrl('/api/v1/me/active-workspace'), {
  71  |       headers: { 'Idempotency-Key': randomUUID() },
  72  |       data: { workspace_id: workspaceId },
  73  |     });
  74  |     expect(response.status()).toBe(200);
  75  |   }
  76  | 
  77  |   @step
  78  |   async goto(projectSlug: string): Promise<void> {
  79  |     await this.page.goto(this.traceabilityUrl(projectSlug));
  80  |   }
  81  | 
  82  |   @step
  83  |   async gotoStory(args: { projectSlug: string, storyValue: string }): Promise<void> {
  84  |     await this.page.goto(this.traceabilityUrl(args.projectSlug, `story=${args.storyValue}`));
  85  |   }
  86  | 
  87  |   @step
  88  |   async readNotFoundText(args: { projectSlug: string, storyValue: string }): Promise<string> {
  89  |     await this.gotoStory(args);
  90  |     await expect(this.notFound).toBeVisible();
  91  |     return this.notFound.innerText();
  92  |   }
  93  | 
  94  |   @atc('BK-2720')
  95  |   async listsLiveStoriesGroupedByModuleWithNoChain(
  96  |     args: { projectSlug: string, groups: { module: string, labels: string[] }[], absentLabel: string },
  97  |   ): Promise<void> {
  98  |     await this.page.goto(this.buildUrl(`/projects/${args.projectSlug}`));
  99  |     await this.page.getByTestId('project-subnav-traceability').click();
  100 | 
  101 |     await expect(this.picker).toBeVisible();
  102 |     await expect(this.page.getByLabel('User story', { exact: true })).toBeVisible();
  103 |     const groups = this.picker.locator('optgroup');
  104 |     await expect(groups).toHaveCount(args.groups.length);
  105 |     expect(await groups.evaluateAll(nodes => nodes.map(node => node.getAttribute('label'))))
  106 |       .toEqual(args.groups.map(group => group.module));
  107 |     for (const group of args.groups) {
  108 |       await expect(this.picker.locator(`optgroup[label="${group.module}"] option`)).toHaveText(group.labels);
  109 |     }
  110 |     await expect(this.picker.locator('option', { hasText: args.absentLabel })).toHaveCount(0);
  111 | 
  112 |     await expect(this.noStorySelected).toContainText(NO_STORY_SELECTED.heading);
  113 |     await expect(this.noStorySelected).toContainText(NO_STORY_SELECTED.body);
  114 |     await expect(this.chainView).toHaveCount(0);
  115 |     expect(this.addressParams.has('story')).toBe(false);
  116 |   }
  117 | 
  118 |   @atc('BK-2727')
  119 |   async picksStoryAndShowsItsChain(args: { projectSlug: string, story: SeededStory }): Promise<void> {
  120 |     await this.goto(args.projectSlug);
  121 |     await expect(this.noStorySelected).toBeVisible();
  122 | 
  123 |     await this.picker.selectOption({ label: args.story.label });
  124 | 
  125 |     await expect(this.page).toHaveURL(url => url.searchParams.get('story') === args.story.id);
  126 |     await this.expectChainOf(args.story, args.story.key);
  127 |     const params = this.addressParams;
  128 |     expect([...params.keys()]).toEqual(['story']);
  129 |     for (const key of CHAIN_FILTER_KEYS) {
  130 |       expect(params.has(key)).toBe(false);
  131 |     }
  132 |     await expect(this.picker.locator('option:checked')).toHaveText(args.story.label);
  133 |   }
  134 | 
  135 |   @atc('BK-2728')
  136 |   async keepsPickedStoryAcrossReloadSecondTabAndDeepLink(
  137 |     args: { projectSlug: string, story: SeededStory },
  138 |   ): Promise<void> {
  139 |     await this.goto(args.projectSlug);
  140 |     await this.picker.selectOption({ label: args.story.label });
  141 |     await expect(this.page).toHaveURL(url => url.searchParams.get('story') === args.story.id);
  142 |     await this.expectChainOf(args.story, args.story.key);
  143 |     const address = this.page.url();
  144 | 
  145 |     await this.page.reload();
  146 |     await this.expectChainOf(args.story, args.story.key);
  147 | 
  148 |     const secondTab = await this.page.context().newPage();
  149 |     const secondView = new TraceabilityPage({ page: secondTab, request: secondTab.request });
  150 |     await secondTab.goto(address);
  151 |     await secondView.expectChainOf(args.story, args.story.key);
  152 |     await secondTab.close();
  153 | 
  154 |     await this.page.goto('about:blank');
  155 |     await this.page.goto(address);
  156 |     await this.expectChainOf(args.story, args.story.key);
  157 |   }
  158 | 
  159 |   @atc('BK-2729')
  160 |   async leavesNoTraceOfPreviousChainAfterSwitch(
  161 |     args: { projectSlug: string, previous: SeededStory, next: SeededStory },
  162 |   ): Promise<void> {
  163 |     const previousKey = args.previous.key;
  164 |     const nextKey = args.next.key;
```