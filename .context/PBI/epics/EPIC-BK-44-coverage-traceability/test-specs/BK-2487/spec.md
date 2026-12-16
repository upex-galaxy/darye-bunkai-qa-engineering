# BK-2487 Automation Spec: pick a User Story and open its evidence chain

Story: BK-2487 (TMS-Traceability). ATS: BK-2769. ATP: BK-2770. Scope: ticket-driven. Slot: W2. Env: staging.
Written 2026-12-16 for HUMAN GATE 1 (plan approval). No automation code exists yet.

## 1. TC source gate

Tests of the ATS looked at: 48 synced (TC1 to TC49, TC39 absent from the link set).
Signed Candidates (ROI comment `Verdict signed:` created 2026-12-15, before this run): 12.
Out of scope, listed and not automated:

| Group | Tests |
|---|---|
| MANUAL (manual-only) | BK-2754 (TC35), BK-2766 (TC47) |
| READY (Deferred or not yet Candidate) | the other 34 Tests, among them TC2 to TC7, TC11, TC12, TC14 to TC17, TC19, TC20, TC22 to TC30, TC32 to TC34, TC36 to TC38, TC40, TC41, TC46, TC48, TC49 |

## 2. Candidate Tests to ATC to spec file

| Test | TC | Behaviour (one line) | ATC (component.method) | Spec file | Level |
|---|---|---|---|---|---|
| BK-2720 | TC1 | Picker lists live Stories grouped by Module path, no chain, archived Story absent, clean address | TraceabilityPage.listsLiveStoriesGroupedByModuleWithNoChain | tests/e2e/bk-2487/pickUserStory.test.ts | UI |
| BK-2727 | TC8 | Picking a Story shows its chain, address holds only `story=` | TraceabilityPage.picksStoryAndShowsItsChain | pickUserStory.test.ts | UI |
| BK-2728 | TC9 | Picked Story survives reload, second tab, deep link (3 rows, one ATC) | TraceabilityPage.keepsPickedStoryAcrossReloadSecondTabAndDeepLink | pickUserStory.test.ts | UI |
| BK-2729 | TC10 | Switching Story leaves no trace of the old chain; Export snapshot file belongs to the new Story | TraceabilityPage.leavesNoTraceOfPreviousChainAfterSwitch | pickUserStory.test.ts | UI |
| BK-2732 | TC13 | Two quick picks end on the last one, old chain never beside the new selection (1500 ms slowdown) | TraceabilityPage.landsOnLastPickedStoryAfterTwoQuickPicks | pickUserStory.test.ts | UI |
| BK-2737 | TC18 | Recovery-cycle row link: accessible name, opens the chain (row with and without identifier) | TraceabilityPage.opensChainFromRecoveryCycleRowLink | tests/e2e/bk-2487/openChainFromEntryPoints.test.ts | UI |
| BK-2740 | TC21 | Coverage "Trace" narrows the picker to Checkout, project navigation resets it | TraceabilityPage.narrowsPickerFromTraceLinkAndResetsFromProjectNavigation | openChainFromEntryPoints.test.ts | UI |
| BK-2750 | TC31 | Explorer right click "View evidence chain" opens the chain | TraceabilityPage.opensChainFromExplorerContextMenu | openChainFromEntryPoints.test.ts | UI |
| BK-2761 | TC42 | Story of another Project: not found, no hint | TraceabilityPage.showsNotFoundForStoryOfAnotherProject | tests/e2e/bk-2487/rejectBadStoryValue.test.ts | UI |
| BK-2762 | TC43 | Unknown, malformed, repeated `story` value: same not found; empty value is not an error (4 rows, one ATC) | TraceabilityPage.showsSameNotFoundForBadStoryValues | rejectBadStoryValue.test.ts | UI |
| BK-2763 | TC44 | Foreign-workspace Story is indistinguishable from a missing one, page and API | ProjectsApi.answersSameForForeignAndMissingStory (API surface); page surface asserted in the spec through TraceabilityPage helpers | tests/integration/bk-2487/readTraceability.test.ts (API) and rejectBadStoryValue.test.ts (page) | API + UI |
| BK-2764 | TC45 | Traceability API: 400 non-UUID, 404 other Project, 200 own Story, standard error envelope | ProjectsApi.readsTraceabilityOrRefusesBadStoryValue | readTraceability.test.ts | API |

One TC = one ATC key (the manifest gate fails on a duplicated `@atc` id). TC44 has two surfaces: the ATC carries the API surface; the page surface reuses helpers and is asserted at test level (a decision, see section 6).

## 3. Test design (doctrine)

- EP: TC9 (three ways to re-enter), TC43 (three bad-value classes), TC18 (with and without identifier) are parameterized inside ONE ATC each; same expected behaviour per partition.
- BVA: not applicable to the 12 (the 3, 200 and 999/1000/1001 boundaries are Ready or Deferred Tests, outside this run).
- State transition: TC10 and TC13 (switch Story, race of two picks); TC21 (scope set by Trace, reset by project navigation).
- Decision table: TC44 and TC45 (surface x value class x expected status).
- Beyond the AC: every ATC asserts the negative as well (old chain absent, old text absent, no story key in the address, no workspace B name in the answers).
- Lying-test guard: expectations are literals taken from the TC body (titles, identifiers, status codes). Counts and ids are never recomputed from the response under test.

## 4. Known risk

BK-2775 (Open defect on this Story): the explorer context menu takes no keyboard focus, and Coverage hides Trace at 1280 px. Both are outside the 12 (keyboard TC22 is Ready); the viewport is 1920 px (playwright.config). If TC31 or TC21 fail for another reason than data or timing, it is reported to the conductor as a suspected application bug with evidence and nothing is filed.

## 5. Accounts (slot W2)

| Role | Use |
|---|---|
| owner (PAT + saved cookie session) | creates the sandbox workspace A, the Project and its assets; the UI tests run under the owner session |
| outsider (PAT) | creates workspace B ("Ravi Lab", US-900) for TC44; never invited to A |

No password sign-in in any test (ADR-0001). Every write carries the automatic Idempotency-Key (ADR-0002). Sign-in budget spent by this work: zero (roles-setup reuses the saved sessions).

## 6. Decisions (DECIDED, with the option each beat)

1. Data per test, not shared per file: each test creates its own sandbox workspace (SeedSteps.sandboxWorkspace) and Storefront data, then soft-deletes the workspace. Beat: a shared beforeAll sandbox (test-scoped fixtures `asRole` and `uiAs` are not available in beforeAll, and shared state breaks the isolation rule).
2. A new Steps module `tests/components/steps/TraceabilitySteps.ts` seeds the Storefront data. Not a fixture, instantiated in the spec like SeedSteps. Beat: editing the frozen SeedSteps.
3. All UI ATCs live in `TraceabilityPage` (the entry points all end on that page). Beat: new `ProjectMetricsPage` and `ExplorerPanel` components, which the fixtures could not register without a frozen-file edit.
4. `ProjectsApi.archiveUserStory` helper (DELETE `/user-stories/{id}` is an archive) is added in ProjectsApi, which this story owns. Beat: asking for an edit in `AssetsApi` (BK-2486 owns it, merge conflict).
5. Active workspace for the UI: the owner session posts `/api/v1/me/active-workspace` from the page context so the sandbox workspace is the one the page resolves (cookie `bk_active_ws`). Beat: clicking the workspace switcher (slower, more selectors).
6. TC18 uses one Project holding both Stories (with identifier `US-104`, without identifier "Saved cards") instead of two Projects: same cell markup, same behaviour.
7. TC13 slows the RSC navigation request of the picked Stories with `page.route` (1500 ms) and asserts the two-state sequence with web-first assertions. Beat: a sleep.

## 7. Estimate

12 ATCs, 4 UI specs + 1 API spec, about 18 test() blocks. Single worker, serial per file. First run about 4 to 6 minutes on staging, second run the same (sessions reused).

## 8. Out of scope here

Anything not in section 2. No Jira, Xray or git push writes by this worker. Labels and lifecycle transitions (`start_automation`, `automated`) belong to the conductor.
