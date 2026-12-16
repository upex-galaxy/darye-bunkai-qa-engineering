# BK-2474 Automation Plan

Companion of `spec.md` (same folder). Registry of components, ATCs and files; updated in the same commit as any ATC change.

## Components

| Component | Status | Change |
|---|---|---|
| `tests/components/ui/ProjectTestsPage.ts` | extend (story-owned) | 14 ATCs, private inline-locator helpers (`rowCheckbox`, `selectAll`, `bulkBar`, `tagField`, `reviewButton`, `dialog`) |
| `tests/components/api/TestsApi.ts` | extend (story-owned) | helpers `bulkEditTags` and `getTestState` (`@step`, no ATC: no Candidate is API-level) |
| `tests/data/BK-2474.ts` | new | titles, tag builders, Examples tables |
| `tests/components/steps/BulkTagsSteps.ts` | new | `buildWorld`, `seedTests`, `seedVolumeTests`, `snapshot` |
| Fixtures | none | `uiAs`, `asRole`, `ui.projectTests`, `api.tests` already registered |
| Steps | new `BulkTagsSteps` | reuses `SeedSteps.sandboxWorkspace`, `seededProject`, `removeSandbox` |

## ATC registry

| ATC id | Method | Fixture | Spec |
|---|---|---|---|
| BK-3035 | `showSelectionControlsToWriter` | `uiAs` + `asRole` | showSelectionControls |
| BK-3036 | `showNoSelectionControlsToViewer` | `uiAs` + `asRole` | showSelectionControls |
| BK-3037 | `showBulkBarWithLiveCount` | `uiAs` + `asRole` | showBulkBar |
| BK-3044 | `refuseInvalidTagEntry` | `uiAs` + `asRole` | validateTagEntry |
| BK-3045 | `acceptTagEntryAtLimits` | `uiAs` + `asRole` | validateTagEntry |
| BK-3046 | `measureTagLengthInCharacters` | `uiAs` + `asRole` | validateTagEntry |
| BK-3047 | `parseTagEntry` | `uiAs` + `asRole` | validateTagEntry |
| BK-3049 | `limitSelectionSize` | `uiAs` + `asRole` | limitSelectionSize |
| BK-3051 | `previewMixedChange` | `uiAs` + `asRole` | previewBulkChange |
| BK-3089 | `previewPairwiseRow` | `uiAs` + `asRole` | previewBulkChange |
| BK-3059 | `applyAddTagsAndSeeRows` | `uiAs` + `asRole` | applyBulkChange |
| BK-3060 | `applyRemoveTagsFromHolders` | `uiAs` + `asRole` | applyBulkChange |
| BK-3073 | `refuseChangeAfterRoleLoss` | `uiAs` + `asRole` | refuseLostWriteAccess |
| BK-3074 | `refuseChangeAfterRemoval` | `uiAs` + `asRole` | refuseLostWriteAccess |

`kata-manifest.json` was checked: none of these ids or method names exists; `ProjectTestsPage` and `TestsApi` exist and are extended, not duplicated.

## Locators (inline, `data-testid` first, read from the application source)

`tests-list`, `tests-list-count`, `tests-selection-count`, `tests-select-all`, `tests-list-select-<id>`, `tests-list-open-<id>`, `tests-list-row-<id>`, `tests-list-sort-name`, `test-tag-filter`, `tests-bulk-bar`, `tests-bulk-selected`, `tests-bulk-mode`, `tests-bulk-tags`, `tests-bulk-review`, `tests-bulk-clear`, `tests-bulk-ceiling`, `tests-bulk-tags-problem`, `tests-bulk-hidden`, `tests-bulk-dialog`, `tests-bulk-change`, `tests-bulk-count`, `tests-bulk-dialog-hidden`, `tests-bulk-n-changed`, `tests-bulk-n-unchanged`, `tests-bulk-n-refused`, `tests-bulk-refusal-<reason>`, `tests-bulk-apply`, `tests-bulk-cancel`, `tests-bulk-retry`, `tests-bulk-close`, `tests-bulk-done`, `tests-list-no-match`. Roles by name for the region ("Bulk edit the selected Tests") and the checkboxes (`Select <name>`, `Select all Tests shown`).

## Decisions

- DECIDED: no `tests/integration/bk-2474/` spec. Beat: one integration spec per Candidate. Reason: no Candidate asserts an API contract; the API is seed and verification only.
- DECIDED (changed after the separate review): seeding lives in the Steps module `tests/components/steps/BulkTagsSteps.ts` (not registered in a fixture, instantiated in the specs); `tests/data/BK-2474.ts` keeps only titles, builders and Examples. Beat: seeding in the data file. Reason: the review standard puts API orchestration in Steps.
- DECIDED: one `test()` per Jira Test, Examples looped inside, each ATC call is already a named step through the decorator. Beat: one `test()` per row. Reason: one TMS result per Test and one sandbox per Test.
