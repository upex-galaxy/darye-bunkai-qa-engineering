# BK-2474 Automation Spec: bulk-edit tags UI on the Project Tests list

Scope: ticket-driven, Story BK-2474, ATS BK-3090, slot W4, environment staging.
Surface: UI (e2e). No Candidate Test is API-level, so there is no `tests/integration/bk-2474/` spec; the API is used only to seed data and to verify the stored result.

## 1. TC source gate (run start 2026-12-16T16:11:09Z)

All 14 Tests below are at Candidate with a `Verdict signed:` ROI comment whose Jira `created` and `updated` are 2026-12-15 (before the run start). Out of scope, listed and not touched:

| Group | Tests |
|---|---|
| Manual (`manual-only`) | BK-3057 (TC23), BK-3085 (TC51) |
| READY, no Candidate verdict (recorded Deferred or not Candidate) | the other 39 Tests of the ATS (TC4 to TC9, TC14, TC16, TC18 to TC22, TC24, TC27 to TC38, TC41 to TC50, TC52 to TC54) |
| Foreign Test linked by a wrong link type | SQ-153 (project SQ, Candidate): not a BK-2474 Test, Jira link is `Defect` instead of `is tested by`; excluded and reported |

## 2. Candidate Tests to ATC to spec file

| Test | TC | Behaviour (AC) | ATC (component method) | Spec file |
|---|---|---|---|---|
| BK-3035 | TC1 | Owner, Admin, Member see a labelled checkbox per row, a select-all and no bulk bar (S1) | `ProjectTestsPage.showSelectionControlsToWriter(role)` | `tests/e2e/bk-2474/showSelectionControls.test.ts` |
| BK-3036 | TC2 | Viewer sees no checkbox, no select-all, no bar; names stay links (S2) | `ProjectTestsPage.showNoSelectionControlsToViewer()` | same |
| BK-3037 | TC3 | Two ticks show the bar, live count, announcements, controls; untick lowers the count (S3) | `ProjectTestsPage.showBulkBarWithLiveCount(names)` | `tests/e2e/bk-2474/showBulkBar.test.ts` |
| BK-3044 | TC10 | Invalid entries keep Review unavailable and name the problem (S8) | `ProjectTestsPage.refuseInvalidTagEntry(example)` | `tests/e2e/bk-2474/validateTagEntry.test.ts` |
| BK-3045 | TC11 | 20 tags with one of 50 chars, or 20 plus a repeat: Review available, request carries 20 tags and `workspace_id` (S9, E1) | `ProjectTestsPage.acceptTagEntryAtLimits(example)` | same |
| BK-3046 | TC12 | 50-character limit counts characters, not code units (E4) | `ProjectTestsPage.measureTagLengthInCharacters(example)` | same |
| BK-3047 | TC13 | Split on commas only, keep inner spaces and custom casing, lowercase reserved, de-duplicate (E1 to E6) | `ProjectTestsPage.parseTagEntry(example)` | same |
| BK-3049 | TC15 | 201 selected refused with the ceiling message; 200, 199 and 1 allowed; 0 hides the bar (S10, E12) | `ProjectTestsPage.limitSelectionSize(example)` | `tests/e2e/bk-2474/limitSelectionSize.test.ts` |
| BK-3051 | TC17 | Preview: 1 will change, 1 already as requested, 1 refused (20-tag reason, by name), nothing written (S11) | `ProjectTestsPage.previewMixedChange(change)` | `tests/e2e/bk-2474/previewBulkChange.test.ts` |
| BK-3089 | TC55 | Preview classifies the 8 all-pairs rows of mode, tag kind, Test state, hidden state | `ProjectTestsPage.previewPairwiseRow(row)` | same |
| BK-3059 | TC25 | Full success: toast, dialog closed, selection cleared, tags on rows without reload, sort kept (S15) | `ProjectTestsPage.applyAddTagsAndSeeRows(change)` | `tests/e2e/bk-2474/applyBulkChange.test.ts` |
| BK-3060 | TC26 | Remove changes only Tests that hold the tag: "1 Test changed. 1 already as requested." (S16) | `ProjectTestsPage.applyRemoveTagsFromHolders(change)` | same |
| BK-3073 | TC39 | Role drops to Viewer after the list loaded: refused with the permission copy, nothing written (S22) | `ProjectTestsPage.refuseChangeAfterRoleLoss(step)` | `tests/e2e/bk-2474/refuseLostWriteAccess.test.ts` |
| BK-3074 | TC40 | Member removed from the workspace after the list loaded: same refusal (E26) | `ProjectTestsPage.refuseChangeAfterRemoval()` | same |

ATC keys are the Test keys themselves (`@atc('BK-3035')` and so on). Parameterised Tests (TC1, TC10 to TC13, TC15, TC39, TC55) are ONE `test()` per Test that loops its Examples rows through the same ATC, so each Jira Test gets one result. TC Identity holds: each ATC is one precondition plus one action with all expected results inside it.

## 3. Data (each test builds its own, nothing shared)

Per test: `SeedSteps.sandboxWorkspace(roles)` (owner plus only the roles the test uses), then `SeedSteps.seededProject(workspaceId)` (one project, one chain ATC reused by every Test), then `tests/data/BK-2474.ts` creates the Tests with `TestsApi.createTest` on that ATC and sets tags with `TestsApi.setTestTags`. Teardown: `SeedSteps.removeSandbox` in a `finally`. The seeded project adds one extra Test; counts are computed from the data, never hard-coded.

| Need | How it is built | Classification |
|---|---|---|
| Named Tests ("Login happy path", "Checkout declined card", "Cart totals with coupon", and so on) | `createTest` with the Gherkin names | Generate |
| Tags 0, 19, 20 on a Test; reserved `smoke`; custom `Login` | `setTestTags` | Generate |
| 201 Tests all tagged `vol` (TC15) | `createTest` x201 in batches of 8, then `TestsApi.bulkEditTags` in chunks of 200 and 1 | Generate |
| Role change and removal (TC39, TC40) | `target` (invited as Member) acts in the UI; the owner on the cookie session calls `MembersApi.changeMemberRole` / `removeMember` | Modify |
| Stored result checks (tags, version) | `TestsApi.getTest` with the owner PAT | Discover |

## 4. Accounts and sessions

Slot W4 only: `uiAs('owner' | 'admin' | 'member' | 'viewer' | 'target')` for the browser, `asRole('owner')` for seeding and checks, `asRole('owner', { via: 'cookie' })` for member admin routes. No password sign-in, no new sign-in budget; TC40 removes `target` from a sandbox, which revokes its PAT, so the next `roles-setup` re-mints it (one sign-in).

## 5. Deviations from the Gherkin (each is a stated, reviewed choice)

| Id | Gherkin says | Plan does | Why |
|---|---|---|---|
| D1 | Fixed project "BK2474 Bulk Tags" with 219 Tests, workspace C, people Mateo / Diego / Karla | Sandbox workspace per test, roles mapped owner=Mateo, admin and member=Diego, viewer=Karla, `target`=Diego for TC39 and TC40; header count asserted against the seeded total | Isolation, parallel fleet, no shared state |
| D2 | TC15 ticks select-all and unticks until N are selected | 201 and 200 and 199 by unticking from select-all; 1 by Clear selection then ticking one row; 0 by Clear selection | Same selection state with 1 click instead of 200; the ceiling rule reads only the count |
| D3 | TC17 and TC25 verify with "a GET with Mateo's cookie" | GET with the owner PAT (`TestsApi.getTest`) | Same read, same authorization |
| D4 | TC25 "no full page load" | A marker set on `window` before Apply must still be there after the list refreshed | Observable stand-in for a reload |
| D5 | TC39 and TC40 actor "Diego" is a Member | `target` | Role-change and removal tests must not break the `member` session other tests use |
| D6 | TC11, TC13 "the dry run request carries ..." | `page.waitForRequest` on `POST /api/v1/tests/bulk-edit`, body parsed and asserted | Direct evidence |
| D7 | Cleanup steps in the Gherkin | Not needed: the sandbox is soft-deleted | Data is disposable |

## 6. Risks and open points

- R1 Non-active workspace: a sandbox workspace is not the saved session's active workspace. If the project page 404s or redirects, the Code phase will switch the active workspace through the cookie-only `/me/active-workspace` route (to be reported to the conductor if it needs a frozen-file edit).
- R2 TC15 volume: 201 Test creations may hit a plan limit on staging; first run decides. Fallback: report blocked on that single Test, keep the other 13.
- R3 Timing: `TC15` and the shared seeds raise the per-test timeout (`test.setTimeout`), no retries.
- R4 Suspected application behaviour found while coding is reported with evidence and never filed.

## 7. Estimate

14 ATCs in `ProjectTestsPage`, 2 helpers in `TestsApi` (`bulkEditTags`, `getTestState`), 1 data file, 7 spec files. About 40 minutes of staging runtime for the full set, two runs required before close.

## 7b. Code-phase findings

- Active workspace: a sandbox workspace is not the saved session's active workspace, and the project page answers "This page is not available" until `POST /api/v1/me/active-workspace` runs on the browser session. `ProjectTestsPage.activateWorkspace` does it through `page.request`; no frozen-file edit was needed (R1 closed).
- Double-activation guard: a Cancel click within a short window after the confirmation opens is ignored by design (BK-3093), so the ATCs wait for the preview before cancelling.
- TC15 volume: 201 Tests plus two bulk writes seed in about one minute; no plan limit hit (R2 closed).

## 8. Test-Design Checklist

- AC to ATC map: S1 TC1, S2 TC2, S3 TC3, S8 TC10, S9 and E1 TC11, E4 TC12, E1 to E6 TC13, S10 and E12 TC15, S11 TC17, pairwise TC55, S15 TC25, S16 TC26, S22 TC39, E26 TC40. The remaining ATS scenarios are READY or Manual by the signed ROI verdicts and stay out of this run.
- BVA: TC10 (0, 21, 51), TC11 (20 and 21 entries), TC12 (49, 50, 51 ASCII; 50, 51 emoji), TC15 (0, 1, 199, 200, 201).
- Decision table / pairwise: TC55 carries the 8 rows as written in the Test.
- State transition: TC39 (role before Review, role between preview and Apply), TC40 (removed).
- EP merge: same-behaviour entries sit in one parameterised ATC per Test.
