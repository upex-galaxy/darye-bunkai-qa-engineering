# ADR-0001 — Sign in once per test user and reuse the session and the PAT it mints

- **Status:** Accepted (discovered 2026-12-16, confirmed by the owner 2026-12-16)
- **Date:** 2026-12-16
- **Deciders:** QA framework owner
- **Tags:** auth-in-tests, api, fixtures, rate-limit, isolation, discovered
- **Supersedes:** —
- **Superseded by:** —

---

## Context

Discovered, not decided in this session: the target settled its auth model, and the test suite inherits the constraint. Every `/api/v1` route goes through `withApiHandler`, which accepts either the Supabase cookie session or a Bearer PAT (`bk_pat_<prefix>.<secret>`) (`upex-bunkai-tms/.context/ADR/ADR-0001-unified-api-authentication.md`). `POST /api/v1/auth/signin` is public, sets the HttpOnly Supabase cookies and mints a fresh PAT in the same response; only a cookie session can mint further PATs (`POST /api/v1/tokens`). Each sign-in creates a PAT row.

Bunkai throttles credential endpoints in application code (`lib/auth/rate-limit.ts`): 10 sign-ins per 15 minutes per account, plus 10 per minute and 60 per hour per network source. Failed attempts spend the budget, an exceeded budget returns `rate_limited` with `Retry-After`, and the store fails closed. A login-per-test strategy exhausts the budget within one run and makes failures look like product bugs. Merged from two discovery drafts (Phase 2 and Phase 3) that described the same decision.

## Decision

We will sign in each test user once per run, in global setup or by the conductor's `bun run api:login --profile W<N>` before a round, and reuse the result: the PAT, held in memory or in the git-ignored auth state, for API tests; the saved browser storage state for UI tests. No test signs in through the UI or calls `signin` per test, except the specs whose subject is the login itself, which use dedicated users. A `rate_limited` response is an infrastructure failure, not a product failure. Planned budget per account: 8 of the 10.

Invariant: credentials come from environment variable names, never literals; neither the PAT nor the storage state is ever committed.

## Consequences

- **Positive:** stable runs with no rate-limit flake, no PAT row per test, faster suites; API tests use the same Bearer rail as agents and the CLI, so scopes and roles are exercised as shipped.
- **Negative / trade-offs:** tests that sign out, change the password, remove a member or revoke tokens invalidate that user's PATs, so they need dedicated users (a sign-out pool); an expired session or PAT mid-run needs a refresh path; role coverage needs one stored identity per role and per worker.
- **Neutral / follow-ups:** confirm the session cookie name; the remembered staging limit of 8 per 15 minutes is not in the code.

## Alternatives considered

- **Login per test through the UI** — rejected: exceeds the per-account budget.
- **Mint a PAT per test through the API** — rejected: each mint is a sign-in and spends the same budget.
- **Cookie session for every API test** — rejected: couples API checks to browser cookies and skips the Bearer path agents use. Cookie-only routes (PAT minting) still use the session.
- **Seed PATs in the database or bypass login with the service role key** — rejected: the QA database role is read-only, it skips the real issuance path, and it would expose admin credentials to tests.

## References

- `upex-bunkai-tms/lib/auth/rate-limit.ts`, `app/api/v1/auth/signin/route.ts`, `app/api/v1/tokens/route.ts`, `lib/api/principal.ts`
- `upex-bunkai-tms/.context/ADR/ADR-0001-unified-api-authentication.md`, `ADR-0005-pat-issuance-role-gate.md`
- Infra map sections `backend`, `architecture`, `nfr-security` (`bun run context:map infra-context`)
- Owner decisions: `.session/decisions/test-framework-adaptation-2026-12-16.json`
