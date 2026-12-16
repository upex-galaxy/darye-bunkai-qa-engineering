# BK-2486 automation spec: ATC Library, latest Run result in the project workbench

Scope: ticket-driven (Medium). Story BK-2486, ATS BK-3025. Worker slot W3 (`QA_WORKER=W3`), environment staging. Branch `test/BK-2486-automation`.

## 1. TC source gate (evidence read from Jira this run)

Read through `acli jira workitem view <KEY> --fields comment` on 2026-12-16 (run start is after every timestamp below).

| Group | Tests | Evidence |
|---|---|---|
| In scope: Candidate, ROI `Verdict signed` comment created and updated 2026-12-15 (comment ids 14652..14667) | 16: BK-2980, 2981, 2983, 2984, 2985, 2986, 2997, 2999, 3000, 3002, 3004, 3012, 3015, 3017, 3018, 3019 | status Candidate, labels `automation-candidate`, `regression-candidate` |
| Out of scope: Manual (terminal) | BK-2990 (TC12), BK-3016 (TC38) | `ROI verdict: Manual` comment |
| Out of scope: Deferred (recorded on the Story as `Prioritization: Deferred scenarios`, comment of 2026-12-15 20:02 UTC) | the other 28 Tests at READY (TC1, TC4, TC9, TC10, TC11, TC13 to TC18, TC20, TC23, TC25, TC27 to TC33, TC35, TC36, TC42 to TC46) | status READY, no ROI comment on the Test |

Test key = TC number + 2978 (BK-2980 is TC2).

## 2. What the feature is

The project workbench (explorer tree, Table view, Mind map, ATC page, open ATC tab, workbench search) reads the "latest Run result" of every ATC from one derived rule: the most recently STARTED Run that contains the ATC; the ATC's last position in that Run decides; an open Run reads Running; a finished Run position without a result reads Skipped; no Run reads Unrun; a container shows the most severe of Fail, Blocked, Running, Unrun, Skipped, Pass. The result is exposed in the UI as the accessible name `Latest Run result: <Word>` (dot) and `Most severe result: <Word>` (roll-up), and in the API as `status` (`pass|fail|blocked|skipped|running|unrun`) on `GET /api/v1/atcs/{id}`, `GET /api/v1/atcs/search` and `GET /api/v1/tests/{id}`.

## 3. Test to ATC to spec map

Layer follows the verification: UI surfaces are E2E (`{ test }` hybrid: data through the API, check through the UI), API-only checks are integration (`{ api }`/`asRole`). Every ATC carries its own Test key as `@atc('BK-xxxx')`. Method names are final.

| Test | TC | ATC method (component) | Spec file | Fixture | Technique |
|---|---|---|---|---|---|
| BK-2980 | TC2 | `readsPassWhenNewestRunPassedAfterOlderFail` (AtcLibraryPage) | tests/e2e/bk-2486/readLatestRunResult.test.ts | test | State transition (Fail then Pass) |
| BK-2981 | TC3 | `readsFailWhenLatestRunMarkedFailed` (AtcLibraryPage) | same | test | EP: Fail partition |
| BK-2983 | TC5 | `readsSkippedWhenNewestRunLeftAtcUnmarked` (AtcLibraryPage) | same | test | State: finished Run, no result |
| BK-2984 | TC6 | `readsUnrunWhenNoRunContainsAtc` (AtcLibraryPage) | same | test | EP: Unrun partition, chip count |
| BK-2985 | TC7 | `readsRunningWhenNewestRunIsOpen` (AtcLibraryPage) | same | test | State: Running, no chip |
| BK-2986 | TC8 | `lettersNewestRunDecideAcrossTwoTests` (AtcLibraryPage), parameterized, 2 rows | tests/e2e/bk-2486/resolveNewestRunAcrossTests.test.ts | test | Decision table (order swap) |
| BK-3004 | TC26 | `picksRunThatStartedLast` (AtcLibraryPage), parameterized 60 s and 7200 s | same | test | BVA on back-dated start (duration) |
| BK-2997 | TC19 | `listsExactlyTheAtcsAChipCounts` (AtcLibraryPage), parameterized fail, blocked, unrun | tests/e2e/bk-2486/filterByResultChip.test.ts | test | EP per chip |
| BK-2999 | TC21 | `showsMostSevereResultUnderStoryAndModule` (AtcLibraryPage), 6 pairs + Module | tests/e2e/bk-2486/rollUpMostSevereResult.test.ts | test | Pairwise over the severity order |
| BK-3000 | TC22 | `rollsNestedModulesUpAndIgnoresArchivedAtcs` (AtcLibraryPage) | same | test | State: archived ATC, nested Module, empty Module |
| BK-3015 | TC37 | `readsFailForAtcRepeated501Times` (AtcLibraryPage) | tests/e2e/bk-2486/readRepeatedAtc.test.ts | test | BVA at 501 positions |
| BK-3012 | TC34 | `exposesNothingToNonMember` (AtcLibraryPage UI half) and `searchAnswersNotFoundForNonMemberProject` (AssetsApi API half), two decorators on the same Test key through one wrapper in the spec | tests/e2e/bk-2486/refuseNonMember.test.ts | uiAs + asRole | Negative authorization |
| BK-3002 | TC24 | `searchCarriesDerivedStatus` (AssetsApi) | tests/integration/bk-2486/searchAtcsLatestResult.test.ts | api/asRole | Integration contract |
| BK-3019 | TC41 | `readsDerivedStatusFromAtcAndTest` (AssetsApi, with TestsApi read) | tests/integration/bk-2486/readDerivedStatusFromEntities.test.ts | asRole | Integration contract, informational |
| BK-3017 | TC39 | `ignoresStoredStatusColumn` (AtcLibraryPage) plus read-only SQL oracle | tests/e2e/bk-2486/ignoreStoredStatus.test.ts | test + DB read | Negative, oracle |
| BK-3018 | TC40 | `matchesIndependentSqlOracle` (AtcLibraryPage) plus SQL oracle and grants read | same | test + DB read | Oracle, grants |

`@atc` decorator uniqueness: an ATC id appears on exactly one method. For BK-3012 the UI and API halves are two steps inside ONE ATC method on AtcLibraryPage that calls `AssetsApi` through the fixture handed in by the spec (an ATC never calls another ATC: the API half is a `@step` helper `searchAtcs` already in AssetsApi, so BK-3012 keeps the single decorator on the page method and the spec performs the API assertion with the existing helper). `kata-manifest.json` check shows no BK-29xx or BK-30xx id taken yet.

## 4. Components

| File | Change | Owner |
|---|---|---|
| tests/components/api/AssetsApi.ts | add ATCs `searchCarriesDerivedStatus` (BK-3002), `readsDerivedStatusFromAtcAndTest` (BK-3019); helpers for duplicate and archive endpoints used by TC22 | story-owned |
| tests/components/ui/AtcLibraryPage.ts | locators inline (`explorer-filter-*`, `explorer-filters`, `atc-library` table, mind map, tabs, search box) and the 11 UI ATCs above | story-owned |
| tests/components/steps/LatestResultSteps.ts | NEW Steps module: builds a Project with named ATCs and Tests and drives Runs to a target result (`finishedWith(atc, result)`, `openRun`, `abortedRun`, `ciSubmission`). No assertions of its own. Not registered in a fixture (instantiated by specs like SeedSteps). Reported to the conductor as a new file | new |
| tests/data/BK-2486.ts | story data builders: the Gherkin ATC titles, six-ATC chip matrix, six severity pairs, 501-position chain, name prefix from `DataFactory.runPrefix` | new |
| tests/utils/atcLatestResultOracle.ts | NEW read-only SQL helper for TC39 and TC40: `Bun.sql` over the `DBHUB_*` read-only role (values by name from `process.env`, never printed), one query for the independent oracle, one for stored-status column and one for `has_function_privilege`. See question Q1 | new |

Existing `SeedSteps.seededProject()` is not enough (one ATC, one passed Run), so it stays untouched and `LatestResultSteps` builds richer data on the same APIs (`AssetsApi`, `TestsApi`, `RunsApi`, `ProjectsApi`).

## 5. Data (Discover, Modify, Generate: all Generate)

Every test creates its own sandbox workspace with `SeedSteps.sandboxWorkspace()` (owner only; TC34 uses the outsider role that is never invited), builds its Project, Module, User Story, Criterion, ATCs, Tests and Runs through the API with the owner PAT, and soft-deletes the workspace in `finally`. Names use `DataFactory.runPrefix`, so they are unique per run and slot. Nothing depends on staging data.

| Need | How it is produced |
|---|---|
| Fail, Pass, Blocked | mark every step `failed`, `passed`, `blocked`, then `finishRun` (verdict passed or failed) |
| Skipped (TC5) | start a Run of the Test, mark nothing, `finishRun` verdict `passed` (E4 rule) |
| Running (TC7, TC21) | `createRun` and leave it open, ATC steps pending |
| Unrun (TC6) | ATC with no Test or Test never run |
| Newest-by-start (TC2, TC8) | Runs created and finished one after another, so start order equals creation order |
| Back-dated CI Run (TC26) | `POST /runs/submissions` with PAT, `verdict: passed`, `duration_seconds` 60 or 7200 after a human Run finished |
| Two Tests, same ATC (TC8) | two Tests each chaining the ATC |
| Nested Module, archived ATC (TC22) | child Module through ProjectsApi; archive through `DELETE /atcs/{id}`, to be confirmed against the OpenAPI facade in the Code phase |
| 501 positions (TC37) | one Test whose `atc_ids` repeats one ATC 501 times; if the API refuses more than 500 chain positions the ATC is reported as a finding with evidence (see risks) |
| Stored status (TC39) | the SQL helper reads `atcs.status` (read-only role); the UI reads the derived result |

## 6. Accounts and budget

Slot W3 roles owner (all writes), outsider (TC34). PAT and cookie state are reused from `.auth/profiles/W3` and `.auth/staging/W3` (smoke already ran with 0 sign-ins). No password sign-in in any spec. `rate_limited` is INFRA, never a product failure. Writes carry fresh Idempotency-Keys through ApiBase; `runs/submissions` uses its own domain `idempotency_key` (ADR-0026), generated per call.

## 7. Assertions policy

- Expected values are literals from the TC (Fail, Pass, Skipped...), never recomputed from the response.
- UI result read from the accessible name `Latest Run result: <Word>` on each surface (tree row, Table row, Mind map `title`/aria-label, ATC page header, tab, search result), so the assertion cannot pass on a dot colour alone.
- A bug-driven red-before-green is N/A (these are regression tests of delivered behaviour); each assertion is a lying-test check target at Review.
- Known defects BK-2719 (list/detail read the stored column and say `unrun`), BK-2771 (write answers), BK-2787 (legend), BK-2788 (chat card stale), BK-2790 (failed read replaced by Unrun): where a TC expects the derived result on a surface the defect still breaks, the assertion stays strict and the test is annotated with the existing `knownDefect` helper (`tests/utils/knownDefect.ts`) so the suite reports it as a known defect, not a pass. No bug is filed by this worker.

## 8. Risks and open points

| # | Risk | Plan |
|---|---|---|
| R1 | TC37: 501 chain positions may be refused by the Test create API (limit 500 on submissions) | try; if refused, report evidence, keep BK-3015 blocked on the Product side, do not weaken the Test |
| R2 | TC39 and TC40 need SQL. Specs have no DB client and `package.json` is frozen | Q1 |
| R3 | TC40 compares every ATC of two Projects with an oracle; the oracle must be read-only and use the exact tie rule (start time, run id, position) | single SELECT, no writes, credentials by name only |
| R4 | UI timing: workbench loads results per page load | web-first assertions only (`toBeVisible`, `toHaveAccessibleName`), reload via `page.goto`, no waits |
| R5 | Mind map and Table view locators are not in the foundation | discovered with `/playwright-cli` in Code, kept inline in AtcLibraryPage |
| R6 | Stage environment drift (known staging defects BK-2719 etc.) | `knownDefect` annotation, reported in the final report |

## 9. Estimate

16 Tests, 16 ATCs, 5 UI spec files with 11 UI ATCs, 2 integration files with 3 API ATCs, 1 Steps module, 1 SQL helper. Roughly 6 to 8 hours of build plus staging runs.

## 10. Questions for the conductor (answers wanted with the plan approval)

- Q1 (TC39, TC40 SQL): recommended: write `tests/utils/atcLatestResultOracle.ts` with `Bun.sql` over the existing `DBHUB_*` read-only variables, no `package.json` change. Alternative: automate only the UI and API halves of both Tests and keep the SQL assertions out (reported as not automated).
- Q2: approve the new Steps file `tests/components/steps/LatestResultSteps.ts` (not registered in a fixture), which is the natural home of the Run-driving chains.
