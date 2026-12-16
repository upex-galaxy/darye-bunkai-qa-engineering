# BK-2487 Automation Plan

Companion of `spec.md` (the what). This file is the how and the registry to keep in step with the code.

## Files

| File | Change |
|---|---|
| tests/components/api/ProjectsApi.ts | add `readsTraceabilityOrRefusesBadStoryValue` (BK-2764), `answersSameForForeignAndMissingStory` (BK-2763), helper `archiveUserStory`, helper `getTraceabilityRaw` |
| tests/components/ui/TraceabilityPage.ts | add the 10 UI ATCs and the page locators (inline) |
| tests/components/steps/TraceabilitySteps.ts | NEW, seeds Storefront, a covered Story, workspace B |
| tests/data/BK-2487.ts | NEW, literal data of the TCs (names, identifiers, titles) and payload builders |
| tests/e2e/bk-2487/pickUserStory.test.ts | NEW, TC1, TC8, TC9, TC10, TC13 |
| tests/e2e/bk-2487/openChainFromEntryPoints.test.ts | NEW, TC18, TC21, TC31 |
| tests/e2e/bk-2487/rejectBadStoryValue.test.ts | NEW, TC42, TC43, TC44 (page surface) |
| tests/integration/bk-2487/readTraceability.test.ts | NEW, TC44 (API surface), TC45 |

## ATC registry (kept in step with kata-manifest.json)

BK-2720, BK-2727, BK-2728, BK-2729, BK-2732, BK-2737, BK-2740, BK-2750, BK-2761, BK-2762 on TraceabilityPage; BK-2763, BK-2764 on ProjectsApi. None of these ids exists in the manifest today (checked 2026-12-16).

## Fixtures

E2E: `{ asRole, uiAs }` (API seeding by PAT, UI under the owner cookie session). Integration: `{ asRole }` only, no browser. Steps are instantiated directly.

## Data (Discover, Modify, Generate)

Generate everything, nothing is assumed in staging.

- Workspace A: `SeedSteps.sandboxWorkspace()` (run-prefixed), soft-deleted in `finally`.
- Project (run-prefixed name), Modules "Checkout" and "Search" (literal, unique inside the fresh Project), Stories US-104 "Password reset", US-118 "Cart totals", US-127 "Weekly digests", US-090 "Guest checkout" (archived through DELETE), a Story "Saved cards" with no identifier.
- Chain content (criterion, ATC, Test, finished Run) only for the Stories a test reads.
- Workspace B (outsider PAT): Project "Ravi Lab", Story US-900 "Secret roadmap", soft-deleted in `finally`.
- Second Project with a Story for TC42 ("US-300 Refunds" in Project "Refunds" of the same workspace).

## Waits

Web-first assertions only. The slow navigation of TC13 uses `page.route` with a delay, then `expect(...).toBeVisible()` and `toHaveURL`. No timeouts, no `networkidle`.

## Not changed

Frozen files (COMMON.md rule 5). Needs from the conductor: none so far.
