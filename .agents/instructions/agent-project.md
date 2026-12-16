---
id: project
title: 'Project-specific instructions'
load_when: 'anything specific to this project: its own conventions, guardrails, environments or vocabulary not covered by another section'
triggers: []
paths: []
---

# Project-specific instructions

> Project-owned overlay. The boilerplate delivers this file once and never overwrites it; every other file in this folder is synced from upstream. Write this project's own rules here, one heading per topic, instead of editing `AGENTS.md` or a synced section. Knowledge about the system under test belongs in a project context skill (`<aspect>-context`), not here.

Add `triggers:` regex sources to the frontmatter above when a rule here should be routed by keyword (the hook reads them), and keep every `NEVER` / `MUST` line reachable: cite `Rule #N`, binding: `/<skill>`, or enforced: `bun run <script>` (checked by `bun run instructions:check`).

## Project context skills

One row per skill this project authored: the `<aspect>-context` skills `project-context` mode `context-skill` creates, and any other skill the project added. The skill router in `agent-skills-and-mcps.md` is synced, so `bun sync` overwrites a row written there; this file is never overwritten. Add each skill's trigger phrases to `triggers:` above as regex sources too, so the hook routes this file when a prompt names them. `bun run instructions:check` fails a row whose `.agents/skills/<slug>/SKILL.md` does not exist.

| Skill | Trigger | Purpose |
|---|---|---|

## Project Assessment (Phase 1)

Assessment Date: 2026-12-15

Target repository: `../upex-bunkai-tms` (read-only).

### Testing Maturity: 2/4
- Current state: Moderate (unit-level suite in the target, E2E and API automation live in this QA repo)
- Test files: 432 `*.test.ts(x)` in the target, colocated with source
- Frameworks: `bun test` with happy-dom
- Coverage: unknown (no coverage report found)

### Documentation State: Complete
- README: yes
- API docs: yes (OpenAPI generated, Scalar reference)
- Architecture: yes (`.context/SRS/architecture-specs.md`, 50+ ADRs)
- Setup guide: yes (`docs/setup/`)

### Code Quality
- [x] ESLint: configured
- [x] Prettier: configured
- [x] TypeScript: strict
- [x] Pre-commit hooks: configured (Husky, lint-staged, oxlint)

### CI/CD Maturity: None
- No `.github/workflows` in the target repo; deploys assumed through the Vercel Git integration (unverified).

### Identified Risks

| Risk | Severity | Evidence (path only) | Mitigation |
|------|----------|----------------------|------------|
| No CI workflow in the target repo | MEDIUM | `../upex-bunkai-tms/.github` (absent) | Confirm where tests and deploys run; record in Phase 3 |
| No E2E or API integration project in the target | MEDIUM | `../upex-bunkai-tms` (no `tests/` or `e2e/`) | QA repo owns E2E and API automation |
| App-level API rate limiter not implemented | MEDIUM | `../upex-bunkai-tms/.context/SRS/non-functional-specs.md` | Add negative rate-limit cases to the test plan |
| Domain glossary partly stale versus migrations | LOW | `../upex-bunkai-tms/.context/business/domain-glossary.md` | Domain map cites migrations first; see `discovery-gaps` |
| Token-shaped literals in billing test fixtures | LOW | `../upex-bunkai-tms/app/api/v1/billing/webhook/route.test.ts` | Fixtures only; no hardcoded secret found in app source |

No HIGH risks found.

### Phase Prioritization

- Phase 1: Normal, schema and in-repo docs are rich
- Phase 2: Normal, SRS and ADRs exist and seed the architecture map
- Phase 3: Extended, CI/CD and production host are unknown
- Phase 4: Normal, Jira host is configured; run `bun run jira:check`

### Blockers
- [ ] Production URL and CI/CD location need the owner's answer (see `.context/project-config.md` Discovery Gaps)

## Test framework adaptation

Source of truth: `.context/reports/test-framework-adaptation-plan.md` (approved plan and its execution log) and the Accepted ADRs in `.context/ADR/`.

- Auth strategy: hybrid. One `POST /api/v1/auth/signin` returns a Supabase cookie session and a PAT (`body.pat.token`). Bearer PAT for API tests, saved storage state for UI tests and for cookie-only routes (`/tokens` mint and revoke, sign-out, workspace delete and restore). Sign in once per role and reuse (ADR-0001); a `rate_limited` answer is an infrastructure failure, never a product failure.
- Session reuse: `tests/setup/roles.setup.ts` keeps one PAT and one storage state per role under `.auth/<env>/<QA_WORKER>/`, probing `GET /api/v1/me` before any sign-in. Specs get them through the `asRole(role, { via })` and `uiAs(role)` fixtures, never by signing in.
- Writes: `ApiBase` sends a fresh `Idempotency-Key` on every write; a replay or conflict test passes `idempotencyKey` explicitly (ADR-0002).
- OpenAPI source: the staging spec at `/api/openapi`, synced only by the foundation run or the conductor; components import the facades in `api/schemas/`, never `@openapi`.
- First entity: Workspace and membership (`WorkspacesApi`, `MembersApi`, `SeedSteps.sandboxWorkspace`), then the seeded project chain (`SeedSteps.seededProject`).
- Test users: one ladder of roles per worker slot plus a sign-out pool, declared by name in `.env.schema`; the shared password is typed by the owner only (Rule #1).
- CI: the suite workflows and the EDD staging job read the test users by secret name only (`STAGING_QA_PASSWORD` and the account emails declared in `.env.schema`) and run as worker slot W4 unless the repo Variable `QA_WORKER` says otherwise. Which secrets exist on GitHub is the owner's call; none were pushed by the adaptation.
- Open gaps: listed in the plan's Discovery Gaps and execution log.
