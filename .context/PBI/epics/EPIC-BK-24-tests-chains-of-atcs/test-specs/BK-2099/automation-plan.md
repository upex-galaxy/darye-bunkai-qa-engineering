# BK-2099 Automation Plan

Companion of `spec.md` (same folder). Registry of components, ATCs and files; updated in the same commit as any ATC change.

## Components

| Component | Layer | Status | Change |
|---|---|---|---|
| `tests/components/api/TestsApi.ts` | Api | exists | add two ATC methods; helpers unchanged |
| `tests/components/steps/BulkTagsSteps.ts` | Steps | exists | reused, unchanged |
| `tests/components/steps/SeedSteps.ts` | Steps | exists | reused, unchanged |
| `tests/data/BK-2099.ts` | data | new | seeds and expected literals |

Fixture: `{ asRole }` from `@TestFixture`, API only, no browser (same as `tests/integration/bk-2487`). Nothing to register in `ApiFixture` (TestsApi is already registered).

## ATC registry

New ATCs:

| ATC id | Component | Method | Description |
|---|---|---|---|
| BK-2498 | TestsApi | `addTagReportingChangedAndUnchanged(args)` | add one tag to three Tests (none, holder, other tag), report per Test |
| BK-2506 | TestsApi | `removeTagFromHoldersOnly(args)` | remove one tag from two Tests, only the holder changes |

Existing helpers reused (no `@atc`): `TestsApi.getTest`, `TestsApi.bulkEditTags`, `TestsApi.createTest`, `TestsApi.setTestTags`.
Existing ATCs reused: none (the manifest has no ATC for `bulk-edit`, and no entry for BK-2498 or BK-2506).

## API details

| Aspect | Value |
|---|---|
| Endpoint | POST /api/v1/tests/bulk-edit |
| Types | `BulkEditTestsPayload`, `BulkEditTestsResponse`, `TestResponse` from `@schemas/tests.types` |
| Auth | owner PAT, atc:write |
| Return | `Promise<[APIResponse, BulkEditTestsResponse]>` |

## Files and order

- [ ] `tests/data/BK-2099.ts`: titles, `ADD_CASE` and `REMOVE_CASE` (seeds plus expected tags and counts).
- [ ] `TestsApi.ts`: the two ATCs (a shared `BulkTagArgs` type at the top of the file).
- [ ] `tests/integration/bk-2099/curateTagsInBulk.test.ts`: `test.describe('BK-2099: curate tags in bulk by API', { tag: ['@regression'] })`, two `test()` blocks, each world built in `beforeEach` and torn down in `afterEach`.
- [ ] Run the spec, then types, lint, `bun run kata:manifest`, stage `kata-manifest.json`.

Titles: `BK-2498: should report changed and unchanged per Test when adding "smoke", given a selection with an untagged Test, a Test tagged smoke and a Test tagged login`; `BK-2506: should remove "regression" only from Tests carrying it, given a Test tagged regression and api and a Test tagged api`.

## Test scenarios

File `tests/integration/bk-2099/curateTagsInBulk.test.ts`, fixture `{ asRole }`.

1. BK-2498. Preconditions: sandbox in `beforeEach`, then `seedTests` with [untagged, smoke-tagged, login-tagged]. ATC: `owner.tests.addTagReportingChangedAndUnchanged({ workspaceId, tag, testIds })`. Test-level assertions: none. Teardown: `removeSandbox` in `afterEach`.
2. BK-2506. Preconditions: sandbox in `beforeEach`, then `seedTests` with [regression+api, api]. ATC: `owner.tests.removeTagFromHoldersOnly({ workspaceId, tag, testIds })`. Teardown the same (`afterEach`).

## Decisions

| Decision | Value | Why |
|---|---|---|
| One file, two tests | `curateTagsInBulk.test.ts` | one feature (curate tags in bulk) and one signed flow; data still isolated per test |
| ATC owns the before and after reads | yes | the GET only confirms the action (Rule 7), so it stays in the ATC; the TC lists version and `updated_at` among its own assertions |
| `getTestState` not reused | `getTest` | `getTestState` drops `updated_at` |
| No ADR | n/a | ticket-local, fails the "hard to reverse" gate |

## Success criteria

- [ ] Both TCs pass on local and staging with zero retries.
- [ ] Both ATCs fail when the endpoint response is altered (lying-test check).
- [ ] KATA layers, aliases, max 2 positional params, no comments, no hardcoded credentials.
- [ ] TC lifecycle: `start_automation` when Phase 2 opens, `create_pr` when the PR opens, `merged` only once the code is on `main`.
