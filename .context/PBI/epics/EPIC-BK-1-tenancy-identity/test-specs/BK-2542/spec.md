# BK-2542 Automation Spec: TMS-Workspace, change a teammate's role

Scope: ticket-driven (Medium). Story BK-2542, ATS BK-2700, ATP BK-2701. Slot W2 (`QA_WORKER=W2`), branch `test/BK-2542-automation`. Plan written 2026-12-16, awaiting approval before any code.

## 1. TC source gate (run at the start of this session)

All 15 Candidates read from Jira on 2026-12-16 16:07Z. Each is at `Candidate` and carries one ROI comment with a `Verdict signed:` line (Daryelin Rossell, test-documentation session of 2026-12-15). Every comment has `created` equal to `updated`, on 2026-12-15, so all predate this run: gate open for all 15.

Out of scope (listed, never automated here): 39 Tests at READY (recorded Deferred or still in design), BK-2687 at MANUAL, and BK-703 (a Test of another story that the sync links to BK-2542 through a wrong link type).

## 2. Candidate map: Test key to ATC to spec

Components: `MembersApi` (story-owned, gets the role-change ATCs), `BugsApi` (NEW, no existing component covers `/bugs`; helpers only, no ATC), `WorkspaceMembersPage` (story-owned, gets the UI ATC). Specs: `tests/integration/bk-2542/` (API) and `tests/e2e/bk-2542/` (UI).

| Test | Title (short) | Level | ATC method | Spec file |
|---|---|---|---|---|
| BK-2644 | TC1 Owner raises Member to Admin on the members screen | e2e | `WorkspaceMembersPage.raiseMemberToAdminFromRoleControl` | `e2e/bk-2542/changeMemberRole.test.ts` |
| BK-2645 | TC2 Admin lowers Admin to Member | api | `MembersApi.lowerAdminToMember` | `integration/bk-2542/changeRoleLadder.test.ts` |
| BK-2647 | TC4 Viewer raised to Member creates an ATC on the next action | api | `MembersApi.raiseViewerToMember` (the 201 on the next create is a test-level assertion) | `integration/bk-2542/changeRoleSideEffects.test.ts` |
| BK-2649 | TC6 Admin lowered to Viewer, 2 Bugs unassigned | api | `MembersApi.lowerAdminToViewerUnassigningBugs` | `integration/bk-2542/changeRoleSideEffects.test.ts` |
| BK-2658 | TC15 Admin changing the Owner: 403 cannot_change_owner_role | api | `MembersApi.refuseChangingTheOwner` | `integration/bk-2542/changeRoleRefusals.test.ts` |
| BK-2659 | TC16 Own role: 409 cannot_change_own_role (3 rows) | api | `MembersApi.refuseChangingOwnRole` (parameterized, 1 partition) | `integration/bk-2542/changeRoleRefusals.test.ts` |
| BK-2660 | TC17 owner role: 422 invalid_member_role, even from the Owner | api | `MembersApi.refuseOwnerRoleRequest` | `integration/bk-2542/changeRoleRefusals.test.ts` |
| BK-2662 | TC19 Member sends the request: 403 not_an_admin (2 rows) | api | `MembersApi.refuseMemberSendingTheRequest` (parameterized) | `integration/bk-2542/changeRoleRefusals.test.ts` |
| BK-2669 | TC26 lowered Admin's token: 403, token not revoked | api | `MembersApi.refuseInviteFromLoweredAdminToken` | `integration/bk-2542/changeRoleTokens.test.ts` |
| BK-2670 | TC27 token without workspace:admin: 403 | api | `MembersApi.refuseTokenWithoutAdminScope` | `integration/bk-2542/changeRoleTokens.test.ts` |
| BK-2673 | TC30 role written directly through the data API is refused | api | `MembersApi.refuseDirectDataApiRoleWrite` | `integration/bk-2542/changeRoleRefusals.test.ts` (BLOCKED, see section 6) |
| BK-2674 | TC31 no session and no token: 401 | api | `MembersApi.refuseWithoutCredential` | `integration/bk-2542/changeRoleRefusals.test.ts` |
| BK-2675 | TC32 documented refusal order (11 rows) | api | `MembersApi.refuseInDocumentedOrder` (one ATC, rows driven from `tests/data/BK-2542.ts`) | `integration/bk-2542/changeRoleRefusalOrder.test.ts` |
| BK-2678 | TC35 51 Bugs unassigned and counted | api | `MembersApi.lowerMemberToViewerUnassigningManyBugs` | `integration/bk-2542/changeRoleSideEffects.test.ts` |
| BK-2691 | TC48 bound workspace:admin token changes a role | api | `MembersApi.changeRoleWithBoundAdminToken` | `integration/bk-2542/changeRoleTokens.test.ts` |

14 of 15 are plannable now. TC30 waits on one decision (section 6). Registry check: none of these ids exists in `kata-manifest.json` today (it holds 4 foundation sign-in ATCs only, with placeholder ids), and `MembersApi` has no role-change ATC yet; the existing `changeMemberRole` is a `@step` helper and stays one.

## 3. Test design (floor is the Tests, plus the technique triggers already in them)

- EP: TC16 (3 actor/role rows) and TC19 (2 rows) are same-behavior variants inside one partition, so one parameterized ATC each. TC15, TC17, TC31 are distinct partitions with their own ATC.
- Decision table: TC32 (refusal order) is one ATC fed by 11 rows; every row asserts status and, where the Test names one, `details.reason`.
- State transition: TC2, TC4, TC6, TC26, TC48 move one account through the ladder (member/admin/viewer); each starts from a state the test builds itself.
- BVA: TC35 sits on the page-size boundary (51 > 50, the page limit of the bugs list), and TC6 on N=2.
- Fixed assertions live inside the ATC: status, `previous_role`, `role`, `changed`, `unassigned_bug_count`, `error.code`, `details.reason`, message text. Flow assertions (next-action write, token not revoked, bug and activity state) live in the test.

## 4. Data, accounts and lifecycle

- Slot accounts W2: owner, admin, member, viewer, outsider, target. Mapping to the story's cast: Elena = owner, Mateo = admin, Lucia = member, Tomas = viewer, Ravi = outsider. Priya (a second Admin) and the subject of every change are played by `target`: `target` is invited as Member by `SeedSteps.sandboxWorkspace(['admin','member','viewer','target'])` and the test raises or lowers it as the scenario needs. Per the brief no role account that also acts is ever demoted or removed; every write that changes a role lands on `target`.
- Each test builds its own sandbox workspace (fresh name from `DataFactory`) and soft-deletes it in `afterEach` through `SeedSteps.removeSandbox`. Tests share nothing. TC32 builds a second sandbox to host a token bound elsewhere. Tokens a test mints are revoked in the same `afterEach` (cookie, `TokensApi.revokeToken`).
- Credentials: PATs for plain reads and writes that need only `atc:*`; the cookie session (`asRole(role, { via: 'cookie' })`) for every `PATCH /members/{userId}` and for minting, because a sign-in PAT never holds `workspace:admin`. Workspace-bound `workspace:admin` PATs are minted by the actor's cookie through `POST /tokens` (TC26, TC32, TC48). Zero password sign-ins: sessions come from the saved `.auth` state (ADR-0001). Every write carries a fresh `Idempotency-Key` (ADR-0002, done by `ApiBase`).
- Bugs (TC6, TC35): the owner creates a project and module, then creates Bugs (`POST /bugs`) and assigns them to `target` (`POST /bugs/{id}/assign`). TC35 makes 51 Bugs and 51 assigns (about 105 calls; test timeout raised on that test only).
- TC4 uses `SeedSteps.seededProject(workspaceId)` to get a module, user story and acceptance criterion, then `target`'s pre-change PAT creates an ATC.
- Discover/Modify/Generate: all Generate; nothing assumed in staging except the six slot accounts.

## 5. Deviations from the Test wording (stated, none changes what a Test proves)

1. "The database shows ..." (TC1, TC6, TC15, TC16, TC17, TC19, TC26, TC27, TC35): the specs run on the public API, with no DB connection (the `dbhub` MCP is not reachable from test code). Substitutes: (a) the role of a teammate is read through the no-op oracle, a second `PATCH` with the role the teammate should hold, which answers `200 changed:false previous_role:<current>` and writes nothing; (b) Bugs through `GET /workspaces/{id}/bugs`; (c) token revocation through `GET /tokens` (`revoked_at`); (d) the Owner through `GET /workspaces/{id}` (`owner_user_id`).
2. TC1 asserts the toast and the select value (`member-role-<id>` reads `admin`) in the browser, then the API oracle; the dialog text check reads `change-member-role-modal`.
3. TC32 rows "token bound elsewhere" need a second workspace; one extra sandbox in that test.

## 6. Open point for the conductor (one decision, TC30 only)

TC30 sends a write straight to the data API (PostgREST on the Supabase project) with the user's own session. Test code has no Supabase URL or anon key: neither is in `config/variables.ts` or `.env.schema` (both frozen, and the values are public client-side values, not secrets). Options:

- A (recommended): the conductor adds two non-secret staging variables (Supabase project URL and anon key) to `config/variables.ts` and `.env.schema`. The test then reads the access token from the role's saved cookie state and sends a `PATCH /rest/v1/workspace_members`. Cost: a frozen-file edit; benefit: the real data-path check TC30 exists for.
- B: leave TC30 out of this wave (stays Candidate, reported as blocked on the conductor).

Everything else proceeds regardless of the answer.

## 6b. Decisions after approval (2026-12-16)

- Plan approved by the owner through the conductor. TC30 (BK-2673): option B, stays out of this wave, blocked on the conductor (Supabase URL and anon key in frozen config). `MembersApi.refuseDirectDataApiRoleWrite` is therefore not written.
- Added `tests/components/steps/RoleChangeSteps.ts` (Steps module: sandbox with roles, cookie clients, bound-token minting, Bug seeding, teardown), so the specs share one precondition chain. `BugsApi` is registered in `ApiFixture` inside the same commit (one import, one field, one constructor line, one list entry): the pre-commit manifest gate refuses an unregistered component. This is the only frozen-file edit; the conductor may keep or drop it at integration.

## 6c. TC30 unblocked (2026-12-16, branch `test/BK-2542-tc30`)

- The blocker of section 6 is gone without a frozen-file edit: `SupabaseApi` (written for BK-2447) discovers the public Supabase URL and anon key at runtime from the staging JS bundle. TC30 is automated on that basis.
- Component: the ATC lives in `SupabaseApi.refuseDirectDataApiRoleWrite`, not in `MembersApi` as section 2 named it. A component does not depend on another component (`kata-architecture.md`), and `SupabaseApi` owns every data-API call. Its private writer now takes the table name (default `access_tokens`, so BK-2639 is unchanged), and a `listMembershipRoles` helper reads `workspace_members` through the same session.
- Cast: Mateo = `admin` (the actor), Lucia = `target` (Member in the sandbox), so the teammate whose role the write targets is never an acting role account. The teammate write asks for `admin`, the self write for `owner`. Both writes are filtered by the sandbox `workspace_id`. A write counts as refused on 403 (PostgREST permission denied, migration 0118 revokes UPDATE) or on a 2xx that touches no row; any other status fails the ATC.
- Deviation 5.1 does not apply here: "roles unchanged in the database" is read from `workspace_members` through the data API itself (the select policy lets the Admin read the workspace's rows), before and after the writes; the before-read also proves the session JWT is accepted, so a refusal cannot come from a dead token. The Owner is checked through `GET /workspaces/{id}`.

## 7. Risks and estimate

| Risk | Handling |
|---|---|
| 51-Bug test is slow (about 105 writes) | own timeout; creation in sequence, no retries; if it exceeds 5 min the test is reported, not looped |
| Rate limits on write routes | `rate_limited` stops that step and is reported as INFRA, never retried in a loop |
| Cookie session ages past the access-token life | `roles-setup` already reprobes; a 401 on a cookie client is reported as INFRA |
| `BugsApi` has no OpenAPI facade (frozen `api/schemas/`) | local response types at the top of the component; reported so the conductor can add a facade later |
| Race and suspended-member scenarios | not Candidates of this wave (Deferred in Stage 4): not touched |

Estimate: Code about 4 hours of agent time, Review one pass; first full run about 6 minutes of wall clock, dominated by TC35 and the sandbox builds.

## 8. Run plan

`QA_WORKER=W2 bun run test:integration -- tests/integration/bk-2542` and `QA_WORKER=W2 bun run test:e2e -- tests/e2e/bk-2542`, twice in a row (second run reuses sessions), then `types:check`, `lint:check`, `bun test`, `kata:manifest:check`.
