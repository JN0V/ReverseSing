# Tasks: Export Recording as File

**Input**: Design documents from `specs/002-export-recordings/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/ui-contract.md`, `quickstart.md`

**Tests**: Manual acceptance checks (no automated test harness).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Each task includes exact file paths.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare code structure and helpers needed by all export flows.

- [X] T001 Review `specs/002-export-recordings/spec.md` and `specs/002-export-recordings/contracts/ui-contract.md` to confirm decisions (native `.webm`, filename scheme, UI location)
- [X] T002 [P] Add filename sanitization + timestamp formatting helpers in `www/modules/utils.js` (for `ReverseSing_<name>_<YYYY-MM-DD_HH-mm-ss>.webm`)
- [X] T003 [P] Add a small export helper module in `www/modules/export.js` (skeleton only; no wiring yet)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Wire UI + i18n keys so user-story tasks can be implemented without UI ambiguity.

- [X] T004 Add an Export button to the player section in `www/index.html` (selected recording / player section)
- [X] T005 [P] Add styling for Export button in `www/style.css` (consistent with existing buttons)
- [X] T006 [P] Add DOM references for the Export button in `www/modules/dom.js`
- [X] T007 [P] Add i18n keys for export UI/messages in `www/i18n.js` (EN/FR): `btn_export`, `export_success`, `export_error`, `export_no_selection`
- [X] T008 Wire click handler for Export button in `www/modules/app.js` (call export action; no implementation yet)

**Checkpoint**: Export button exists, is translated, and clicking it calls a stub export handler.

---

## Phase 3: User Story 1 - Export an existing recording (Priority: P1) 🎯 MVP

**Goal**: Export the selected recording as a native `.webm` file.

**Independent Test**: Create a recording, select it, tap Export, and verify a `.webm` file is produced (Web download; Android file write).

### Implementation for User Story 1

- [X] T009 [US1] Implement “get selected recording blob” helper in `www/modules/export.js` (use `getSelectedRecording()` from `www/modules/selectors.js`; prefer `recording.blob`, otherwise load via `window.storage.loadAudio(recording.id)`)
- [X] T010 [US1] Implement filename generation in `www/modules/export.js` using spec scheme and sanitization (uses `recording.name` + `recording.timestamp`)
- [X] T011 [US1] Implement Web export (download) in `www/modules/export.js` using `URL.createObjectURL(blob)` + `<a download>`
- [X] T012 [US1] Implement Android export (filesystem write) in `www/modules/export.js` using `window.Capacitor.Plugins.Filesystem.writeFile` with `Directory.Documents` (or equivalent) WITHOUT introducing new runtime permissions (may be app-scoped depending on Android version)
- [X] T013 [US1] Add user-facing success/error/cancel messages for export result (use i18n keys) in `www/modules/export.js` / `www/modules/app.js` (ensure no hardcoded strings; ensure cancel/deny yields no app state change)
- [X] T014 [US1] Replace the Export button stub in `www/modules/app.js` to call the real export implementation and handle “no selection” case

**Checkpoint**: US1 works on Web (download). Android path may require device validation in US2.

---

## Phase 4: User Story 2 - Export works offline and remains privacy-preserving (Priority: P2)

**Goal**: Ensure export does not require network and does not upload.

**Independent Test**: Turn on airplane mode and export a recording on Web and Android.

### Implementation for User Story 2

- [X] T015 [US2] Ensure export code path uses only local blob + local filesystem APIs (no fetch/network) in `www/modules/export.js`
- [X] T016 [US2] Ensure Export action never modifies `state.recordings` or persistent storage metadata in `www/modules/export.js`
- [X] T017 [US2] Android manual validation: export a file, then locate it with a file manager (Documents / app-created folder; may be app-scoped) using `specs/002-export-recordings/quickstart.md` and adjust export path if needed (WITHOUT adding new permissions in MVP)

**Checkpoint**: Export works offline; no network required.

---

## Phase 5: User Story 3 - Export UI is translated (Priority: P3)

**Goal**: All user-visible strings for export exist in EN/FR.

**Independent Test**: Switch language EN/FR and verify Export button and messages are translated.

### Implementation for User Story 3

- [X] T018 [US3] Ensure Export button uses `data-i18n="btn_export"` in `www/index.html`
- [X] T019 [US3] Ensure export success/error/no-selection messages are translated and used (no hardcoded English/French strings) in `www/i18n.js` and `www/modules/export.js`

**Checkpoint**: EN/FR parity for new export UI.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Cleanups and final validation.

- [X] T020 [P] Add/update any manual acceptance notes in `specs/002-export-recordings/quickstart.md` if implementation details require it
- [X] T021 Ensure no new console errors introduced during export flow on Web
- [X] T022 Run Android build + manual export test on device (post-export file visibility)
- [X] T023 Commit changes for feature 002 (web-first), keeping Android changes minimal

---

## Dependencies & Execution Order

- **Phase 1 (Setup)**: T001–T003
- **Phase 2 (Foundational)**: depends on Phase 1; T004–T008
- **US1**: depends on Phase 2; T009–T014
- **US2**: depends on US1; T015–T017
- **US3**: depends on Phase 2; T018–T019 (can be done in parallel with US1 once UI exists)
- **Polish**: depends on US1–US3; T020–T023

### Parallel Opportunities

- [P] tasks: T002, T003, T005, T006, T007
- After Phase 2: US1 and US3 tasks can proceed in parallel on different files.

---

## Parallel Example: After Phase 2

```text
Task: "Add i18n keys for export UI/messages in www/i18n.js"
Task: "Create export module skeleton in www/modules/export.js"
Task: "Add Export button styling in www/style.css"
```
