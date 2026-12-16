# Test Automation Plan: BK-2447

> Ticket: BK-2447 — Authentication | Sign out through an app-owned endpoint that can also revoke my PATs
> Type: integration (API only; no Candidate has a UI leg)
> Sprint: automation wave 2026-12-16 (fleet slot W1)
> Created: 2026-12-16

## 1. Ticket Summary

- What to test: `POST /api/v1/auth/sign-out` (cookie-only). Default path ends only this session and touches no PAT; `{"revoke_pats": true}` revokes the caller's active PATs (unscoped and every workspace, never another user's), ends every session and reports the count; any Bearer header decides the outcome (valid PAT 403, anything else 401); no credentials 401. TC45 re-checks that the Supabase data API refuses an owner's write that un-revokes, un-expires or widens a token (BK-2588).
- Acceptance criteria: AC-01 (TC1, TC6, TC7), AC-02 (TC8, TC10, TC11, TC13, TC14, TC15, TC16), AC-03 (TC19, TC21, TC22, TC23, TC24), AC-04 (TC25), defect BK-2588 (TC45).
- Dependencies: the foundation (cookie-session contexts, `config.signOutUser(n)`, `TokensApi`, `AuthApi`), BK-2588 and BK-2643 fixes on staging.

## 2. Architecture Decisions

All ticket-local; none passes the three ADR gates (each is reversible inside this story's files).

| # | Decision (DECIDED) | Beat | Why |
|---|---|---|---|
| D1 | API-only. No spec under `tests/e2e/bk-2447/`; `AccountMenu.ts` is not touched | an e2e sign-out through the account menu | No Candidate has a U leg; the web buttons are not wired to the route (Story scope note, PO-3) |
| D2 | Four spec files, each `test.describe.serial`; dependent TCs share one session inside a describe (TC1->TC6->TC7, TC8->TC15->TC13) | one fresh session per TC | The ATP designed those fixtures as shared ("shares TC1 copy", "TC8 PATs", "U2 control, TC8 call"), and every fresh session costs a sign-in from a budget shared by the whole fleet. A failure in the head TC skips the dependants instead of reporting misleading failures |
| D3 | Account partition: SO1 default and small revokes, SO2 TC8 and TC14, SO3 refusals + TC45 + the TC13 control + TC10 (runs last) | any account for any test | `revoke_pats` ends every session of a user, so two tests on one account would kill each other's sessions; SO3 must not be revoked while its aged PAT matures |
| D4 | Oracle = the caller's own `GET /tokens` list (ids, `revoked_at`, `expires_at`) plus a later call with the old credential; a post-state sign-in where every session of the user is dead (TC8, TC10) | DBHub SELECT as in the manual run | Test code has no DB client (DBHub is an agent MCP, read-only, not a runtime dependency); `GET /tokens` returns the same columns, RLS-scoped to the caller |
| D5 | Expired-not-revoked PAT for TC10/TC23 = a 1-day PAT minted on SO3 on the first run, stored in `.auth/staging/W1/bk2447-aged-pat.json` (gitignored), reused forever once expired. Until `expires_at` passes, TC10 and TC23 call `test.skip` with the maturity time in the reason | (a) wait 24 h before delivering; (b) leave TC10/TC23 out | After migration 0142 only time creates such a PAT (ATP F5). Seeding on day 0 and skipping with a stated reason keeps both TCs in the suite and self-healing (re-seeded if the file is lost or the PAT is found revoked) |
| D6 | New component `tests/components/api/SupabaseApi.ts` for the two Supabase surfaces (GoTrue `POST /auth/v1/token?grant_type=refresh_token` for TC7/TC14, PostgREST `/rest/v1/access_tokens` for TC45). It extends `ApiBase` and overrides `apiEndpoint()` to the Supabase origin. Registered in `ApiFixture` as `supabase` (section 8, approved option A) | putting raw `request.post(absoluteUrl)` calls inside `TokensApi` | A different origin is a different surface; overriding `apiEndpoint` keeps the Allure attachments and the header discipline of `ApiBase` |
| D7 | Supabase origin from the session cookie name `sb-<ref>-auth-token`; the public anon (publishable) key discovered once per worker from the staging web bundle (`/login` HTML -> `/_next/static/chunks/*.js`, first token whose JWT payload has `role: anon` and the same `ref`, or an `sb_publishable_` key) | a new `.env` variable | `.env.schema` and `config/**` are frozen, the key is public, and the manual run obtained it the same way. If the conductor prefers a variable, the exact edit is in section 8 |
| D8 | New Steps module `tests/components/steps/SignOutSteps.ts`: `freshSession(slot)` (own `APIRequestContext`, paced sign-in, returns the sign-in body and an `ApiFixture` on that cookie context with no Bearer), `savedSession(slot)` (probe `/me`, reuse, else one sign-in and save), `agedPat()`, `normaliseActivePats(api, keepIds)`. Instantiated directly, never registered in a fixture (Steps rule) | extending `SeedSteps` (frozen) | The foundation listed a "fresh-session helper" for this story but did not ship one; this is it |
| D9 | Sign-in pacing: a ledger file `.auth/staging/W1/bk2447-signin-ledger.json` keeps the last sign-in time; each sign-in waits until 8 s have passed (a condition on elapsed time, not a fixed sleep in a test). A `429 rate_limited` throws `INFRA rate_limited Retry-After=<n>s`; nothing retries | in-memory pacing only | A failed test restarts the Playwright worker, which would reset in-memory pacing |
| D10 | Workspace-scoped PATs (two sandbox workspaces created by the user under test, soft-deleted by the post-state session) only in TC8. TC1, TC13, TC14, TC16 use unscoped PATs with distinct scope sets | workspaces in every revoke test | TC8 is the case whose AC names `pat-wsA`/`pat-wsB`; a workspace is deletable only from a live cookie session, which a revoke-all just ended, so each extra workspace costs a sign-in |
| D11 | TC22 and TC23 send `{"revoke_pats": true}` with the bad Bearer | empty body | The BK-2643 regression only showed with the flag (it revoked every PAT); with the flag a regression is loud, not silent |
| D12 | TC45 decides on the resulting state (`GET /tokens` after the writes) and on "no row came back" from each refused PostgREST call; the HTTP status of each call is attached, not asserted | asserting 401/403 per call | The TC body says statuses are "recorded as observed (not assumed)": PostgREST answers a column-grant refusal with 401/403 and an RLS-filtered update with 200 and `[]` |
| D13 | No Jira or Xray write (no `start_automation` transition, no label flip) | firing `start_automation` at Code start | Fleet brief: Jira and Xray are read-only for workers; the conductor owns the lifecycle |
| D14 | Expected counts are literals or the pre-call active list built by the test (ids the test itself minted or normalised), never read back from the response | `expect(body.revoked_pats).toBe(body.revoked_pats)`-style checks | Lying-test guard |

### Component Strategy

| Decision | Value | Rationale |
|---|---|---|
| Components | `AuthApi.ts` (sign-out ATCs), `TokensApi.ts` (TC13 ATC + typed list helper), new `SupabaseApi.ts` | Story-owned files plus one new surface |
| Fixture | `{ playwright }` from `@TestFixture` + `SignOutSteps`-built `ApiFixture`s | The `{ api }` fixture carries the W1 owner PAT, which must never reach this route; every request here needs its own cookie jar |
| Test files | `tests/integration/bk-2447/{refuseSignOutCredentials,refuseTokenDataApiWrite,signOutDefault,signOutRevokingPats}.test.ts` | verb-first, one file per behaviour family |
| Preconditions | `SignOutSteps` (sessions, PAT normalisation, aged PAT) | reused by all four files |

### [INTEGRATION ONLY] API Details

| Aspect | Value |
|---|---|
| Endpoints | `POST /api/v1/auth/sign-out`; `POST /api/v1/auth/signin`; `GET /api/v1/me`; `GET`/`POST /api/v1/tokens`; `DELETE /api/v1/tokens/{id}`; `GET`/`POST /api/v1/workspaces`, `DELETE /api/v1/workspaces/{id}`; Supabase `POST /auth/v1/token?grant_type=refresh_token`; PostgREST `PATCH`/`POST`/`DELETE /rest/v1/access_tokens` |
| OpenAPI types | `SignOutPayload`, `SignOutResponse`, `SigninResponse`, `MeResponse`, `ApiErrorResponse` from `@schemas/auth.types`; `TokenSummary`, `ListTokensResponse`, `CreateTokenPayload`, `CreateTokenResponse` via `@api/TokensApi`; Supabase shapes typed locally in `SupabaseApi.ts` (not in the Bunkai OpenAPI) |
| Auth | cookie session (fresh or saved jar), Bearer PAT, Bearer Supabase JWT, none |
| Return pattern | `[APIResponse, TBody]` |

## 3. ATC Registry

### Existing ATCs (Reuse)

None (manifest holds only the four `BK-TBD-SIGNIN-*` placeholders).

### New ATCs (Create)

| ATC ID | Component | Method | Fixed assertions inside the ATC |
|---|---|---|---|
| BK-2595 | AuthApi | `signOutKeepingPats(body)` | 200, body exactly `{ revoked_pats: 0 }` |
| BK-2600 | AuthApi | `refuseEndedSessionOnLaterCalls()` | `GET /me` and `GET /tokens` with the old jar: 401 `unauthorized` |
| BK-2601 | SupabaseApi | `refuseRefreshAfterDefaultSignOut(refreshToken)` | status 4xx, no `access_token` in the body |
| BK-2602 | AuthApi | `signOutRevokingEveryActivePat(expected)` | 200, `revoked_pats === expected` |
| BK-2609 | AuthApi | `refuseRevokedPatsOnPatRoutes(tokens)` | each PAT on `GET /me`, `GET /tokens`, `GET /workspaces`: 401 `unauthorized` |
| BK-2607 | TokensApi | `confirmOtherUserPatsUntouched(tokens)` | each PAT on `GET /tokens`: 200; each listed with `revoked_at` null |
| BK-2605 | AuthApi | `signOutRevokingWithNoActivePat()` | 200, `revoked_pats === 0` |
| BK-2610 | AuthApi | `signOutRevokingExactCount(expected)` | 200, `revoked_pats === expected` (rows 1 and 25) |
| BK-2608 | AuthApi | `signOutRevokingEndsEverySession(expected)` | 200, `revoked_pats === expected` |
| BK-2604 | AuthApi | `signOutRevokingSkipsInactivePats(expected)` | 200, `revoked_pats === expected` |
| BK-2613 | AuthApi | `refuseSignOutWithBearerPat(token)` | 403 `forbidden`, message "Sign-out ends a browser session. A personal access token cannot sign itself out." |
| BK-2615 | AuthApi | `refuseSignOutWithCookieAndValidPat(token)` | 403 `forbidden`, same message |
| BK-2616 | AuthApi | `refuseSignOutWithInvalidBearer(authorization)` | 401 `unauthorized` "Invalid token." (one call per variant, parameterised in the test) |
| BK-2617 | AuthApi | `refuseSignOutWithExpiredPat(token)` | 401 `unauthorized` "Invalid token." |
| BK-2618 | AuthApi | `refuseSignOutWithSupabaseJwt(jwt)` | 401 `unauthorized` "Invalid token." |
| BK-2619 | AuthApi | `refuseSignOutWithoutCredentials()` | 401 `unauthorized` "Authentication required." |
| BK-2639 | SupabaseApi | `refuseOwnerTokenTampering(targets)` | every refused write returns no row (non-2xx, or 2xx with `[]`); statuses attached |

The five revoke ATCs share one private `postSignOut()` in `AuthApi`; they differ by Test key and by what the test asserts around them. No ATC calls another ATC.

### New Helpers (No @atc)

| Component | Method | Returns | Description |
|---|---|---|---|
| AuthApi | `openSession(credentials, patName)` (`@step`) | `[APIResponse, SigninResponse]` | password sign-in on this component's own cookie context; 200 or throws (429 = INFRA) |
| AuthApi | `postSignOut(body, headers?)` (private) | `[APIResponse, SignOutResponse \| ApiErrorResponse]` | raw sign-out call shared by the ATCs |
| TokensApi | `activeTokens()` (`@step`) | `TokenSummary[]` | list filtered to `revoked_at` null and not expired |
| TokensApi | `tokenById(id)` (`@step`) | `TokenSummary \| undefined` | one row from the list |
| SupabaseApi | `revokeOwnTokenThroughDataApi(id)` (`@step`) | `[APIResponse, rows]` | the TC45 positive guard (the only write the policy allows) |
| SupabaseApi | `accessTokenFromStorageState(state)` (static) | `string \| null` | reads `access_token` from the `sb-<ref>-auth-token` cookie (chunked or not) |
| SignOutSteps | `freshSession`, `savedSession`, `agedPat`, `normaliseActivePats`, `sandboxWorkspaces`, `pacedSignIn` | see D8, D9 | preconditions |

## 4. Test Data Strategy

| Data | Source | Lifecycle |
|---|---|---|
| SO1, SO2, SO3 credentials | Discover: `config.signOutUser(n)` (names only) | persistent accounts |
| Fresh cookie sessions S1, S1b | Generate: paced sign-in | per test; ended by the test itself |
| SO3 saved session | Generate once, Discover after (probe `/me`) | persistent across runs until a revoke-all |
| PAT trio, U2 control PATs, 1/25 PATs, R (revoked) | Generate: `POST /tokens` with the session; R via `DELETE /tokens/{id}` | per test; revoked by the sign-out or `DELETE` in `afterAll` |
| Aged PAT E | Generate once (1-day PAT), Discover after | permanent once expired; re-seeded if missing or found revoked |
| Two sandbox workspaces (TC8) | Generate: `POST /workspaces` with the run prefix | soft-deleted by the TC8 post-state session |
| Supabase anon key | Discover: public bundle | cached per worker process |

### `tests/data/BK-2447.ts` additions

Run-prefixed PAT names (`bk2447-<run>-<label>`), scope sets per named PAT, the TC22 header variants (`revoked`, `Bearer bk_pat_garbage`, `Bearer abc`, `Bearer `), the 403/401 message literals, the TC45 tamper payloads.

## 5. Test Scenarios

### File: tests/integration/bk-2447/refuseSignOutCredentials.test.ts (SO3 saved session)

`beforeAll`: `savedSession(3)`, mint pat-A (`atc:read`) and pat-B (`run:execute`), mint and `DELETE` pat-R, `agedPat()`. `afterAll`: `DELETE` pat-A and pat-B.

| Test | ATC | Test-level assertions |
|---|---|---|
| `BK-2613: should answer 403 and change nothing when a Bearer PAT calls the route given an active PAT and no cookie` | `refuseSignOutWithBearerPat` | active list before = after; jar still 200 on `/me` |
| `BK-2615: should answer 403 and keep the session when a valid cookie arrives with a valid Bearer PAT` | `refuseSignOutWithCookieAndValidPat` | jar 200 on `GET /tokens`; pat-A `revoked_at` null |
| `BK-2616: should answer 401 and keep the session when a valid cookie arrives with a revoked or malformed Bearer` (4 variants) | `refuseSignOutWithInvalidBearer` | after each: jar 200; active list unchanged; pat-R `revoked_at` unchanged |
| `BK-2617: should answer 401 and keep the session when a valid cookie arrives with an expired Bearer PAT` | `refuseSignOutWithExpiredPat` | precondition: E listed with `expires_at` < now and `revoked_at` null (skip with reason until true); after: jar 200, E unchanged |
| `BK-2618: should answer 401 when a Supabase access token is sent as Bearer` | `refuseSignOutWithSupabaseJwt` | precondition: JWT `exp` > now (guards a vacuous pass); jar 200 after |
| `BK-2619: should answer 401 unauthorized with no credentials` | `refuseSignOutWithoutCredentials` | none beyond the ATC (fresh empty context) |

### File: tests/integration/bk-2447/refuseTokenDataApiWrite.test.ts (SO3 saved session)

| Test | ATC | Test-level assertions |
|---|---|---|
| `BK-2639: should refuse a token owner's data-API write that clears revoked_at, clears expires_at or adds workspace:admin to scopes` | `refuseOwnerTokenTampering` | `GET /tokens`: R still revoked with its original timestamp; A `expires_at`, `scopes`, `workspace_id` unchanged; A still listed; no extra row. Positive guard: `revokeOwnTokenThroughDataApi(A)` returns one row with `revoked_at` set, then a `revoked_at = null` PATCH returns no row |

Data: A = PAT with `expires_in_days: 30`, R = PAT then `DELETE`. Both belong to SO3 and end revoked.

### File: tests/integration/bk-2447/signOutDefault.test.ts (SO1)

`beforeAll`: `freshSession(1)` -> S1 (keeps the sign-in body for the refresh token), mint trio (unscoped, three scope sets), save a copy of the jar.

| Test | ATC | Test-level assertions |
|---|---|---|
| `BK-2595: should end my session, answer 200 {"revoked_pats": 0} and keep every PAT usable when the body is empty` | `signOutKeepingPats('')` | each trio PAT 200 on `GET /tokens`; the list read with one trio PAT shows all three with `revoked_at` null |
| `BK-2600: should answer 401 on every later Bunkai call with the old S1 cookie after a default sign-out` | `refuseEndedSessionOnLaterCalls` (on a context built from the saved jar copy) | none beyond the ATC |
| `BK-2601: should refuse a refresh with the old refresh token after a default sign-out` | `refuseRefreshAfterDefaultSignOut` | none beyond the ATC |

### File: tests/integration/bk-2447/signOutRevokingPats.test.ts

Serial describe A (SO2 under test, SO3 control): `beforeAll`: `freshSession(2)`, two sandbox workspaces, normalise SO2 to exactly pat-unscoped, pat-wsA, pat-wsB; SO3 saved session mints u2-pat-1 and u2-pat-2.

| Test | ATC | Test-level assertions |
|---|---|---|
| `BK-2602: should revoke every active PAT, report the count and end the session when revoke_pats is true` | `signOutRevokingEveryActivePat(3)` | old jar 401 on `/me`; post-state session: the three ids have `revoked_at` set, every row still listed, no other row changed; workspaces soft-deleted |
| `BK-2609: should answer 401 with every revoked PAT on PAT routes after a revoking sign-out` | `refuseRevokedPatsOnPatRoutes(trio)` | none beyond the ATC |
| `BK-2607: should leave another user's PATs active and authenticating when revoke_pats is true` | `confirmOtherUserPatsUntouched(u2 pats)` | SO3 jar still 200; `afterAll` revokes u2 PATs |

Single tests:

| Test | Account | ATC | Test-level assertions |
|---|---|---|---|
| `BK-2605: should answer 200 {"revoked_pats": 0} and still end the session when revoke_pats is true given no active PAT` | SO1 | `signOutRevokingWithNoActivePat` | precondition: every active PAT deleted, list shows 0 active; after: jar 401 on `/me` |
| `BK-2610: should revoke exactly the active PATs and report the same count when revoke_pats is true given <n> active PATs` (n = 1, 25) | SO1 (two sessions) | `signOutRevokingExactCount(n)` | each PAT 401 on `GET /tokens` after (25 checked in one loop of Bearer calls); jar 401 |
| `BK-2608: should end every session of the person on every device and refuse the old refresh token when revoke_pats is true` | SO2 (S1 and S1b) | `signOutRevokingEndsEverySession(3)` | S1 and S1b 401 on `GET /tokens`; S1b refresh token refused through `SupabaseApi` (4xx) |
| `BK-2604: should revoke only the active PATs and not count the expired and already-revoked ones when revoke_pats is true` | SO3 (saved session) | `signOutRevokingSkipsInactivePats(n)` | precondition: E expired-not-revoked (skip with reason until true); after, through a post-state session that becomes the new saved SO3 session: the pre-active ids revoked, E `revoked_at` still null, R `revoked_at` identical |

## 6. Implementation Order (one commit per box where it stands alone)

- [ ] `tests/data/BK-2447.ts` (names, variants, literals)
- [ ] `SupabaseApi.ts` + `SignOutSteps.ts`
- [ ] `AuthApi.ts` sign-out ATCs + `openSession`; `TokensApi.ts` ATC + helpers
- [ ] the four spec files
- [ ] `bun run kata:manifest` in this worktree
- [ ] run on staging twice, `types:check`, `lint:check`, `bun test`, `kata:manifest:check`
- [ ] Jira lifecycle (start_automation, create_pr, merged): conductor, not this worker

## 7. Success Criteria

- [ ] 17 Candidates covered, 1 `@atc` per Test key; the floor is the AC, and the TCs already carry the beyond-AC risk (credential matrix, BVA 1/25, state transitions of the session and of each PAT, other-user isolation, data-API tampering)
- [ ] BVA: TC16 rows 1 and 25; TC10 expired vs active boundary by state
- [ ] KATA: helpers vs ATCs, no ATC calling an ATC, aliases only, no comments, no hard waits
- [ ] Two consecutive green staging runs; no sign-in beyond the budget in section "Sign-in budget per run" of `spec.md`

## 8. Frozen-file edits the conductor owns

1. `tests/components/ApiFixture.ts`: register `readonly supabase: SupabaseApi` (constructor `this.supabase = new SupabaseApi(options)`, and add it to `components`). DONE in this branch with the conductor's approval (option A, 2026-12-16): `kata:manifest:check` fails on an unregistered component, so the edit is required for the commit gate; the conductor applies the identical edit at integration. The specs reach it as `session.api.supabase`.
2. Optional alternative to D7: declare `SUPABASE_URL` and `SUPABASE_ANON_KEY` (public, not `@sensitive`) in `.env.schema` / `.env.example` and expose them in `config/variables.ts`; `SupabaseApi` would then read config instead of the bundle.

## 9. Changes found while coding (2026-12-16)

| # | Change | Why |
|---|---|---|
| C1 | `SupabaseApi.connect()` reads the signed-in app page `/`, not `/login`, and every spec calls it while the session is still live (before the sign-out) | The Supabase browser client ships only in the `app/(app)/layout` chunk, which an anonymous or ended session never receives (run 1: not found in the 22 login chunks) |
| C2 | The empty-body sign-out sends a zero-length `Buffer`, not `''` | Run 1: Playwright serialised `''` as the JSON string `""`, which the route rightly answered 422 (a test bug, not a product bug) |
| C3 | TC45 statuses observed on staging: column-grant refusals 403 (5 writes), RLS-filtered writes 200 with no row (2), own revocation 200 with the database time | Recorded per D12; the ATC accepts either refusal shape; the spec attaches the per-write statuses to the report |
| C4 | Review round 1 (spec and standards reviewers): sign-out ATCs return `[response, body, sentPayload]`; ATCs that loop return their tuples; `SIGN_OUT_MESSAGES` lives in `AuthApi`, `DataApiAttempt` and `REFUSED_REFRESH_CODES` in `SupabaseApi` (no component imports the ticket data file); helpers sit above ATCs | KATA return contract and layer direction |
| C5 | Lying-test guards added: S1b proven alive before TC14; TC13 proves U1's revoke happened in this run; every revoked PAT is proven to authenticate before the call (TC8, TC16); TC1 and TC13 compare `revoked_at` per row before and after; refresh refusals assert a non-empty refresh token and a refusal `error_code`; TC22 asserts the message per variant (`Missing or invalid Authorization header.` for the empty Bearer, `Invalid token.` otherwise) | Each check would otherwise pass with the product broken or with a missing precondition |
| C6 | Hygiene: `patPayload` defaults to `expires_in_days: 1`; TC45 revokes its 30-day PAT in `finally`; TC8 workspaces are soft-deleted through the live U1 session when the post-state session never opened; the SO3 saved session is re-saved after each successful probe; `SignOutSteps` refuses to run unless `workers` is 1 | State left on shared staging accounts; the account partition (D3) relies on one worker |
| C7 | Spec files renamed to user-action verbs: `signOutWithForeignCredentials.test.ts`, `tamperTokenThroughDataApi.test.ts`; `TokensApi.authenticateWithOtherUserPats` | Naming standard |
| C8 | TC16 row 25 runs its 50 Bearer probes concurrently and is marked `test.slow` | Run 4 hit the 60 s timeout after the revoke had passed |
| C9 | Declined: the exact-body check `toEqual({ revoked_pats: n })` stays | AC-01/AC-02 and PO-4 pin the body to exactly `{"revoked_pats": n}`; an extra field is a contract change worth a red test |
| C10 | Declined: BK-2619 title keeps the Jira Test summary verbatim (no "when" clause) | The test title mirrors the signed Test issue summary |
| C12 | Review round 2: TC45 asserts the minted PAT is listed before using it, and its cleanup checks the session before reading and always disposes the contexts | A dead session in cleanup would otherwise mask the original failure |
| C11 | Declined: no post-state list read in BK-2605 and BK-2610 to prove already-revoked rows keep `revoked_at` | Every session of the user is dead after the call, so the read needs one more sign-in per test: SO1 would reach 7 per run and two consecutive runs would exceed 10 per 15 min on that account. The same revoke path is proven to leave other rows untouched by BK-2602 (post-state read) and by BK-2604 once the aged PAT matures |
