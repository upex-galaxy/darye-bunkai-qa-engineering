# BK-2099 Automation Spec: bulk-edit tags API, add then remove a suite tag

Scope: ticket-driven, Story BK-2099, ATS BK-2499, RTP BK-831, environment staging.
Surface: API (integration). No browser. Flow: "Test curation by API: add then remove a suite tag on a selection" (members TC1 and TC6).
Endpoint: `POST /api/v1/tests/bulk-edit`. Contract confirmed from `api/openapi-types.ts` (`TestBulkEditRequest`, `TestBulkEditReport`) and the backend route `../upex-bunkai-tms/app/api/v1/tests/bulk-edit/route.openapi.ts`. The `openapi` and `dbhub` MCPs timed out at connect; no schema or DB probe was made through them.

## 1. TC source gate (run start recorded in progress.md)

| Group | Tests |
|---|---|
| In scope: Candidate, signed ROI 2026-12-02 (`signable-batch.md` rows 1 and 6) | BK-2498 (TC1), BK-2506 (TC6) |
| Out of scope: recorded Deferred | the other 37 Tests of ATS BK-2499 (BK-2502 to BK-2539 except BK-2506) |
| Manual | none |

Gate caveat: the `Verdict signed:` ROI comment timestamps (Jira `created` and `updated` older than the run start) are checked by the orchestrator through `[ISSUE_TRACKER_TOOL]` before Phase 2. This plan used the archived `signable-batch.md` only as the proposal record, not as evidence of the signature.

## 2. Candidate Tests to ATC to spec file

| Test | TC | Behaviour (business rule) | ATC (component method) | Spec file |
|---|---|---|---|---|
| BK-2498 | TC1 | Add "smoke" to a selection of an untagged Test, a Test tagged smoke and a Test tagged login: per-Test changed and unchanged (BR 3, 5) | `TestsApi.addTagReportingChangedAndUnchanged(args)` | `tests/integration/bk-2099/curateTagsInBulk.test.ts` |
| BK-2506 | TC6 | Remove "regression" only from the Test carrying it; the other is unchanged (BR 1, 3, 5) | `TestsApi.removeTagFromHoldersOnly(args)` | same |

ATC keys are the Test keys themselves (`@atc('BK-2498')`, `@atc('BK-2506')`). No separate automated Test issue. Each Jira Test gets its own result because each has its own ATC and its own `test()`.

## 3. Identity and assertion placement

- TC Identity: each TC is one precondition plus one action (one POST). All expected results of the TC are assertions of its ATC.
- Inside the ATC (fixed): read each Test before the call (`getTest`), send the bulk edit, status 200, `requested/changed/unchanged/refused` literals from the TC, per-Test outcome and tags in the report, then read each Test again and compare tags, version delta (+1 changed, 0 unchanged) and `updated_at` (unchanged on the unchanged Test).
- In the test file: seeding, the call, teardown. No further assertions; the TC has no flow-level expectation beyond its ATC.
- Two TCs, two `test()` blocks in one file: the signed flow groups them for the RTP, not for data. TC6 does not consume TC1's result; each test builds its own sandbox (no shared state, parallel safe).

## 4. Reuse versus new (against kata-manifest.json)

| Piece | Status | Note |
|---|---|---|
| `TestsApi` (createTest, setTestTags, getTest, bulkEditTags) | exists | extend with two ATCs; `getTestState` stays untouched (returns no `updated_at`, used by BK-2474) |
| `SeedSteps.sandboxWorkspace`, `seededProject`, `removeSandbox` | exists | owner-only sandbox, roles `[]` |
| `BulkTagsSteps.seedTests({ seeded, specs })` | exists (BK-2474) | seeds the Tests with tags; reuse as is. `TestSeed` comes from `@data/types` |
| `tests/data/BK-2099.ts` | new | titles, seeds, expected literals |
| `tests/integration/bk-2099/curateTagsInBulk.test.ts` | new | |
| `@atc('BK-2498')`, `@atc('BK-2506')` | new | absent from the manifest (checked: 0 matches) |
| New Api, Page or Steps module | none | |

## 5. Data (each test builds its own, nothing shared)

Per test: `beforeEach` creates the sandbox (`SeedSteps.sandboxWorkspace`) and stores it, then `seededProject` and `BulkTagsSteps.seedTests` build the Tests. Teardown: `SeedSteps.removeSandbox(workspaceId)` in `afterEach`.

| Need | How | Class |
|---|---|---|
| Owner PAT with atc:write | `asRole('owner')` (default via PAT, the session the seeding already uses for writes) | Discover |
| Workspace per test | `SeedSteps.sandboxWorkspace([])` | Generate |
| T1 no tags, T2 smoke, T3 login (TC1); T1 regression+api, T2 api (TC6) | `createTest` then `setTestTags` through `seedTests` | Generate |
| Versions and `updated_at` before the call | `TestsApi.getTest` inside the ATC | Discover |
| Titles | unique per run, from the data file constants plus a run suffix | Generate |

The seeded project adds one extra Test in the workspace that is never selected; selection counts come from the ids passed, not from the workspace total.

## 6. Deviations from the Gherkin

| Id | Gherkin says | Plan does | Why |
|---|---|---|---|
| D1 | version read "by GET or a DB read" | GET only (`getTest`) | dbhub unavailable; GET exposes `version`, `tags`, `updated_at` (`ExpandedTest`) |
| D2 | PAT "minted by the seeding helper" | `asRole('owner')`, the repo's existing per-role PAT | existing mechanism, same capability |
| D3 | `workspace_id` optional in body | always sent | same as the BK-2474 seed calls, explicit workspace |

## 7. Risks and open points

- R1: the report tags for T3 (`["login","smoke"]`) are existing-then-added (`order by u.ord` in migration 0139), asserted as written in the TC. If staging returns another order, report it with evidence and do not file it.
- R2: `updated_at` equality on the unchanged Test relies on the server not touching it; a mismatch is a product finding, not a test fix.
- R3: one `seededProject` per test builds a project, module, environment, story, criterion, ATC, Test and a finished Run. Slower than needed, but it is the only supported route to a valid Test chain. Accepted.
- Out of scope notes (risk beyond the AC, all signed Deferred, not automated here): dry run parity (TC15, TC16), the 20-tag cap (TC10 to TC14), refusals and roles (TC30 to TC35), events and version bump on a real change (TC36, TC37).

## 8. Test-Design Checklist

- AC to ATC: add with mixed per-Test outcomes, TC1; remove touching only holders, TC6.
- EP: add partition (not held, held, other tag) is one TC with three members; remove partition (holder, non-holder) is one TC with two members. Nothing is parameterised across partitions.
- BVA: N/A for these two TCs (no range, limit or length in the signed scope; the 20-tag and 50-character boundaries are Deferred TCs).
- State transition: version +1 on changed, unchanged otherwise.
- Decision table and pairwise: N/A (mode is fixed per TC).
- Negative and auth paths: out of scope, signed Deferred.
- Lying-test guard: every outcome is checked in the report and again by a fresh GET; counts are literals from the TC, never recomputed from the response.
