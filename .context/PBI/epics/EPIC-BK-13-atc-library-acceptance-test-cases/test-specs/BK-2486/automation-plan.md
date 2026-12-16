# BK-2486 automation plan (as built)

Companion of spec.md. Records what was implemented and where it differs from the approved plan.

## ATC registry

| Test | ATC method | Component | Spec file |
|---|---|---|---|
| BK-2980 | readsPassWhenNewestRunPassedAfterOlderFail | AtcLibraryPage | tests/e2e/bk-2486/readLatestRunResult.test.ts |
| BK-2981 | readsFailWhenLatestRunMarkedFailed | AtcLibraryPage | same |
| BK-2983 | readsSkippedWhenNewestRunLeftAtcUnmarked | AtcLibraryPage | same |
| BK-2984 | readsUnrunWhenNoRunContainsAtc | AtcLibraryPage | same |
| BK-2985 | readsRunningWhenNewestRunIsOpen | AtcLibraryPage | same |
| BK-2986 | lettersNewestRunDecideAcrossTwoTests | AtcLibraryPage | tests/e2e/bk-2486/resolveNewestRunAcrossTests.test.ts |
| BK-3004 | picksRunThatStartedLast | AtcLibraryPage | same (2 rows) |
| BK-2997 | listsExactlyTheAtcsAChipCounts | AtcLibraryPage | tests/e2e/bk-2486/filterByResultChip.test.ts (3 rows) |
| BK-2999 | showsMostSevereResultUnderStoryAndModule | AtcLibraryPage | tests/e2e/bk-2486/rollUpMostSevereResult.test.ts |
| BK-3000 | rollsNestedModulesUpAndIgnoresArchivedAtcs | AtcLibraryPage | same |
| BK-3015 | readsFailForAtcRepeated501Times | AtcLibraryPage | tests/e2e/bk-2486/readRepeatedAtc.test.ts |
| BK-3012 | exposesNothingToNonMember | AtcLibraryPage | tests/e2e/bk-2486/refuseNonMember.test.ts |
| BK-3017 | ignoresStoredStatusColumn | AtcLibraryPage | tests/e2e/bk-2486/ignoreStoredStatus.test.ts |
| BK-3018 | matchesIndependentSqlOracle | AtcLibraryPage | same |
| BK-3002 | searchCarriesDerivedStatus | AssetsApi | tests/integration/bk-2486/searchAtcsLatestResult.test.ts |
| BK-3019 | readsDerivedStatusFromAtcAndTest | AssetsApi | tests/integration/bk-2486/readDerivedStatusFromEntities.test.ts |

## Supporting code

- tests/components/steps/LatestResultSteps.ts: new Steps module (workbench, ATC, chain, Run driving, submitted CI Run with a workspace-scoped run:execute token minted by the cookie session and revoked after, archive, settle).
- tests/data/BK-2486.ts: titles and tables.
- tests/utils/atcLatestResultOracle.ts and atcOracleQuery.ts: read-only SQL through a `bun` child process (Playwright runs on Node, which has no `bun` module).
- AssetsApi helpers (no decorator): searchAtcsUnchecked, archiveAtc, submitAutomatedRun, chatCardStatus. They belong to a Runs or chat surface; the conductor may move them at integration.

## Decisions and deviations

- The sandbox workspace is not the owner's active workspace, so the UI page switches workspace through the workspace switcher before opening the project (`selectWorkspace`).
- BK-3012: the Test says "same not-found as an unknown project id" for the search; the app answers an unknown or foreign project_id with 200 and an empty list, so the assertion is equality of the two answers plus an empty list while the foreign project holds a matching ATC.
- BK-3004: the 60 s row waits until the human Run is older than 61 s so the CI Run (started 60 s before its submission) really started later.
- BK-3015: the chat card is read through `POST /workspaces/{id}/chat/entities/resolve` (status value), not through the chat panel UI.
- Test lifecycle transitions and the `automated` label flip were not executed: this worker may not write to Jira or Xray, and a TC reaches `automated` only on the production branch.
