# Project Configuration

> Project: darye-bunkai-qa-engineering (system under test: Bunkai)
> Generated: 2026-12-15

## Repositories

| Repository | URL | Branch | Purpose |
|------------|-----|--------|---------|
| upex-bunkai-tms (local: `../upex-bunkai-tms`) | https://github.com/upex-galaxy/upex-bunkai-tms.git | staging (default per `origin/HEAD`) | Bunkai application: Next.js web app, REST API under `app/api/v1`, Supabase migrations, `apps/bunkai-cli` |
| bunkai-qa-engineering (this repo) | not recorded | main | QA framework (KATA boilerplate) that tests Bunkai |

Single repository for frontend and backend (no separate backend repo). `frontend_repo` and `backend_repo` in `.agents/project.yaml` are `null`; the local path above is the target.

## Tech Stack

Source: `../upex-bunkai-tms/package.json`, `tsconfig.json`, `supabase/migrations/`, `vercel.json`.

### Frontend
- Framework: Next.js 15 (App Router) with React 19
- Language: TypeScript (`strict: true`)
- Styling: Tailwind CSS 3.4, Radix UI primitives, class-variance-authority, lucide-react, sonner
- State and data: TanStack Table, dnd-kit, cmdk (command palette), Monaco editor, react-markdown with rehype-sanitize

### Backend
- Framework: Next.js route handlers (`app/api/v1/**`), OpenAPI generated with zod-to-openapi (`openapi:gen`, Scalar API reference)
- Language: TypeScript on Bun (scripts, CLI) and Node runtime on Vercel
- ORM: none; Supabase client (`@supabase/supabase-js`, `@supabase/ssr`) and SQL RPC functions defined in migrations. Validation with Zod 4
- Integrations: Stripe (billing), Resend (mail), Jira (workspace connection, import)
- CLI: `apps/bunkai-cli` (`bun run bunkai`)

### Database
- Type: PostgreSQL (Supabase), constrained values are text + CHECK (no native enums)
- Provider: Supabase (Auth, Realtime, Storage); 138 migration files in `supabase/migrations/`
- Access: DBHub MCP (`dbhub.toml`, read-only QA role, values resolved from env at spawn); session pooler port 5432 per the file note

### Infrastructure
- Cloud: Vercel (`vercel.json` declares two daily crons: digest send and storage cleanup)
- CI/CD: no `.github/workflows` in the target repo; local Husky hooks only (`commit-msg`, `pre-commit`, `framework-gates.sh`). SRS names GitHub Actions as intended
- Monitoring: Sentry and PostHog named in `.context/SRS/architecture-specs.md`; not verified in code

### Testing and quality tooling (target repo)
- Unit tests: `bun test`, 432 `*.test.ts(x)` files colocated with source; happy-dom registrator
- Lint and format: ESLint (antfu config), oxlint, Prettier, Husky, lint-staged
- No E2E or API test project in the target; QA automation lives in this repo

## Environments

| Environment | URL | Purpose | Access |
|-------------|-----|---------|--------|
| Local | http://localhost:3000 | Dev (`next dev`) | Direct |
| Staging | https://staging-upexbunkai.vercel.app | Pre-prod testing; default QA environment | Cookie login at `/login` or `POST /api/v1/auth/signin` (mints a `bk_pat_*` PAT in the response). Code limit: 10 sign-ins per 15 min per account. Credentials by name: `STAGING_USER_EMAIL`, `STAGING_USER_PASSWORD` |
| Production | https://upexbunkai.vercel.app (from `webapp_domain`; `environments.production.web_url` is null) | Live | Unconfirmed, see gaps |
| API | `<web url>/api/v1` on every host; spec at `/api/openapi` (also served at `/openapi.json`), docs at `/api/docs` | Contract source for `api:sync` | Public, same host as the web app |

## Tools and Access

- Issue tracker: Jira, site `https://upexguild1.atlassian.net`, resolved via `acli` and `bun xray`
- Project key: BK
- Database: DBHub MCP (read-only QA role); credentials live in env names `DBHUB_*`, never in docs
- Docs: in-repo `.context/{SRS,PRD,business,ADR}` of the target repo

## Access Checklist

- [x] Repository read access (target repo cloned at `../upex-bunkai-tms`, remote is GitHub)
- [ ] Database access (MCP): `dbhub` MCP timed out at connect in this session; not verified
- [x] Issue tracker access: project key and host configured; live check belongs to Phase 4 (`bun run jira:check`)
- [ ] Staging environment reachable: URL configured, reachability not tested in Phase 1
- [ ] CI/CD visibility: blocker, target repo has no workflows (see gaps)

## Discovery Gaps

- [ ] Production web and API URLs: `environments.production.*` are null; confirm the production host with the owner
- [x] API base URL for staging and local: confirmed, `<web url>/api/v1` on the web host (`lib/urls.ts`, routes); still to be written to `.agents/project.yaml` by test-framework-adaptation
- [ ] CI/CD: no `.github/workflows` in `upex-bunkai-tms`; ask the owner where builds, tests and deploys run (Vercel Git integration is assumed, unverified)
- [ ] Monitoring: Sentry and PostHog are named in the SRS only; no dependency in `package.json`
- [ ] One Supabase project reportedly backs every environment (release ledger); confirm
- [ ] `.env.example` of the target names `SUPABASE_PUBLISHABLE_KEY`/`SUPABASE_SECRET_KEY` but `lib/env.ts` requires `NEXT_PUBLIC_SUPABASE_ANON_KEY`/`SUPABASE_SERVICE_ROLE_KEY`
- [ ] DBHub MCP timed out in two sessions; live schema not verified (adaptation or project-context data refresh should retry)
- [ ] Production version of the staging data model: migrations were read, a live schema dump was not
- [ ] Default branch: local checkout is `staging`, `.agents` docs elsewhere may assume `main`; confirm which branch the deploys follow
