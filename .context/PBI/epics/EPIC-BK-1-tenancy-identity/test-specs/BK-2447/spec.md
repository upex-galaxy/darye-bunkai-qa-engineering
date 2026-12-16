# BK-2447: Sign out through an app-owned endpoint that can also revoke my PATs

| Field | Value |
|-------|-------|
| **Priority** | P0 (authentication, bulk write on a credentials table, session invalidation) |
| **Phase** | Standalone (fleet run `bunkai-automation-2026-12-16`, slot W1) |
| **Items** | 17 TCs, 17 ATCs, 4 integration spec files, 0 e2e specs |
| **Dependencies** | Foundation package (adaptation plan section 14); BK-2588 fix (TC45), BK-2643 fix (TC22) live on staging |
| **Requires** | Sign-out pool SO1, SO2, SO3 (never the W1 role accounts); staging only; public Supabase anon key read from the staging bundle; one 1-day PAT aged 24 h for TC10 and TC23 |
| **Source** | Story: BK-2447 (ATS BK-2640, ATP BK-2641, ATR BK-2642) |

## Summary

Automates the 17 signed Candidate Tests of BK-2447 as API integration tests against staging: the default sign-out keeps every PAT, the opt-in `revoke_pats` sign-out revokes exactly the caller's active PATs and ends every session, and the route refuses every credential that is not a live cookie session (Bearer PAT, Supabase JWT, revoked, expired or malformed Bearer, nothing at all). TC45 re-proves the BK-2588 fix on the Supabase data API. Every check ends on an observable outcome: response status and body, a later call with the old credential, and the caller's own token list read through `GET /tokens`.

## Test Cases

> Bodies live in Jira. Synced copies sit under the Story's `test-cases/`; run
> `bun run jira:sync-issues get BK-2447 --include-comments` if they are not on disk.
> TC source gate passed for all 17 on 2026-12-16T16:06Z (status Candidate, one
> `Verdict signed:` ROI comment each, created and updated 2026-12-15, before the run).

| TMS ID | TC | Title (short) | Type | Priority | Spec file |
|--------|----|---------------|------|----------|-----------|
| BK-2595 | TC1 | default sign-out, empty body: 200 `{"revoked_pats":0}`, every PAT still usable | Positive | P0 | signOutDefault |
| BK-2600 | TC6 | old S1 cookie answers 401 on later Bunkai calls after a default sign-out | Positive | P1 | signOutDefault |
| BK-2601 | TC7 | old refresh token refused after a default sign-out | Integration | P1 | signOutDefault |
| BK-2602 | TC8 | `revoke_pats: true` revokes every active PAT, reports the count, ends the session | Positive | P0 | signOutRevokingPats |
| BK-2609 | TC15 | every revoked PAT answers 401 on PAT routes after TC8 | Positive | P1 | signOutRevokingPats |
| BK-2607 | TC13 | another user's PATs stay active and authenticating during TC8 | Negative | P1 | signOutRevokingPats |
| BK-2605 | TC11 | no active PAT: 200 `{"revoked_pats":0}`, session still ends | Positive | P2 | signOutRevokingPats |
| BK-2610 | TC16 | 1 and 25 active PATs: exact count, all revoked (BVA) | Boundary | P1 | signOutRevokingPats |
| BK-2608 | TC14 | every session of the person ends; old S1b refresh token refused | Integration | P0 | signOutRevokingPats |
| BK-2604 | TC10 | expired and already-revoked PATs skipped and not counted | Positive | P1 | signOutRevokingPats (time-gated) |
| BK-2613 | TC19 | Bearer PAT, no cookie: 403 and nothing changes | Negative | P1 | refuseSignOutCredentials |
| BK-2615 | TC21 | valid cookie + valid Bearer PAT: 403, session kept | Negative | P1 | refuseSignOutCredentials |
| BK-2616 | TC22 | valid cookie + revoked, garbage, short or empty Bearer: 401, session kept | Negative | P1 | refuseSignOutCredentials |
| BK-2617 | TC23 | valid cookie + expired Bearer PAT: 401, session kept | Negative | P1 | refuseSignOutCredentials (time-gated) |
| BK-2618 | TC24 | Supabase access token as Bearer: 401 | Negative | P2 | refuseSignOutCredentials |
| BK-2619 | TC25 | no credentials: 401 | Negative | P1 | refuseSignOutCredentials |
| BK-2639 | TC45 | owner's data-API write cannot clear `revoked_at`/`expires_at` or widen scopes (BK-2588 retest) | Integration | P0 | refuseTokenDataApiWrite |

Out of scope (not Candidates, listed only): 26 Tests at READY (TC2-TC5, TC9, TC12, TC17, TC18, TC20, TC27-TC43), TC44 at MANUAL (BK-2638), and TC26 (BK-2620), dropped and no longer synced under the Story. None is automated here.

## Automation Plan

**Order** (one Playwright worker, files run alphabetically, each file serial):
1. `refuseSignOutCredentials.test.ts` (SO3, non-destructive): seeds or reuses the aged PAT on its first run.
2. `refuseTokenDataApiWrite.test.ts` (SO3, non-destructive except its own throwaway PATs).
3. `signOutDefault.test.ts` (SO1): TC1 -> TC6 -> TC7 on one session, as the ATP fixture design chains them ("shares TC1 copy").
4. `signOutRevokingPats.test.ts` (SO1, SO2, SO3 as control): TC8 -> TC15 -> TC13 chained (ATP: "TC8 PATs", "U2 control, TC8 call"), then TC11, TC16 a/b, TC14, and TC10 last because it ends every SO3 session.

**Shared fixtures**:
- SO3 saved session (`.auth/staging/W1/bk2447-so3.json`): reused across runs while `GET /me` answers 200 (ADR-0001); one sign-in otherwise. Hosts TC19, TC21-TC25, TC45 and the TC13 control PATs.
- Aged PAT on SO3 (`.auth/staging/W1/bk2447-aged-pat.json`): a 1-day PAT minted on the first run; TC10 and TC23 run once it is past `expires_at` and stay runnable forever after (an expired PAT is never revoked by the route, which is exactly what TC10 asserts).
- Fresh sessions on SO1 and SO2: one sign-in each through the paced helper (at least 8 s apart, `rate_limited` fails as INFRA naming `Retry-After`, never retried).

**Blocked by**: time only. TC10 and TC23 need the aged PAT to be past its expiry: on the first run of 2026-12-16 they report SKIPPED with the maturity time; from 2026-12-17 ~16:30Z they run. Nothing else.

**Preconditions for the whole scope**: `STAGING_SO{1,2,3}_EMAIL` set (checked by name), shared password set, W1 `roles-setup` green (not used by these specs, but the integration project depends on it), staging reachable.

**Sign-in budget per run**: SO1 4 (TC1 group, TC11, TC16 a, TC16 b), SO2 4 (TC8, TC8 post-state read, TC14 S1 and S1b), SO3 0-1 (saved session) plus 1 once TC10 runs (its post-state read, which becomes the next saved SO3 session). At most 9-10 per run, two consecutive runs stay under 10 per account per 15 min and under 20 per hour from this machine.

## Merged TCs (if any)

None.

## Updated TCs (if any)

None. Deviations from the TC bodies are listed in `automation-plan.md` section 2 (oracle through the API instead of DBHub, workspace-scoped PATs only in TC8).

## Acceptance Criteria

- [ ] 17 TCs automated, one `@atc('<TC key>')` each, all API level (`tests/integration/bk-2447/`)
- [ ] All pass on staging twice in a row (TC10 and TC23 SKIPPED with a maturity annotation until the aged PAT expires)
- [ ] `types:check`, `lint:check`, `bun test`, `kata:manifest:check` green; separate verifier review clean
