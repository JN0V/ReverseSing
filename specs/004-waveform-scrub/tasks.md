# Tasks: Waveform Scrub (Seek)

**Input**: Design documents from `/specs/004-waveform-scrub/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Not requested. Verification is manual (see `quickstart.md`).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Align on existing code paths and add minimal scaffolding for interaction handling.

- [X] T001 Review existing waveform rendering and playback code in `www/script.js` (identify canvas element, waveform draw function, playback state variables)
- [X] T002 Review i18n and messaging patterns in `www/i18n.js` and `www/script.js` (how user-facing messages are shown)
- [ ] T003 [P] Add a short developer note in `specs/004-waveform-scrub/contracts/ui-contract.md` if implementation details discovered require clarifying behavior (only if needed)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared primitives required by all user stories.

- [X] T004 Implement a single source of truth for playback position state in `www/script.js` (e.g., `currentPositionSeconds`) without changing the tech stack
- [X] T005 Implement a helper to map waveform x-coordinate to time in `www/script.js` (clamp to `[0, duration]`, handle very short recordings)
- [X] T006 Implement a helper to apply a seek position to both normal and reverse playback modes in `www/script.js` (no UI yet)
- [X] T007 [P] Add/verify a helper to redraw waveform with an overlay playhead cursor in `www/script.js` (separate draw function or optional overlay draw)

**Checkpoint**: Foundation ready — user story work can begin.

---

## Phase 3: User Story 1 - Seek by tapping the waveform (Priority: P1) MVP

**Goal**: User can tap/click the waveform to change playback position.

**Independent Test**: Start playback, tap near the end of the waveform, verify playback continues from near the end.

- [X] T008 [US1] Identify the waveform canvas DOM element and current event listeners in `www/index.html` and `www/script.js`
- [X] T009 [US1] Add tap/click handling on waveform canvas in `www/script.js` (desktop mouse + mobile touch via pointer events if available)
- [X] T010 [US1] On tap: compute target time using T005 and apply seek using T006 in `www/script.js`
- [X] T011 [US1] Ensure tap-to-seek works when playback is stopped: next Play starts from selected position in `www/script.js`
- [X] T012 [US1] Implement empty-state guard: if no recording selected, prevent seek and show user message in `www/script.js`
- [X] T013 [P] [US1] Add EN/FR i18n strings for the empty-state message in `www/i18n.js`
- [X] T014 [US1] Manual validation of US1 using `specs/004-waveform-scrub/quickstart.md` steps 1–5 (tap portion)

**Checkpoint**: US1 is functional and independently demoable.

---

## Phase 4: User Story 2 - Scrub by dragging on the waveform (Priority: P2)

**Goal**: User can drag on the waveform to scrub precisely; playhead follows in real time.

**Independent Test**: While audio is paused or playing, drag across waveform and verify position updates smoothly.

- [X] T015 [US2] Add scrubbing state tracking in `www/script.js` (e.g., `isScrubbing`, `scrubWasPlaying`, `scrubTargetSeconds`)
- [X] T016 [US2] Implement pointer down/move/up handlers on waveform canvas in `www/script.js` (capture pointer; support mouse + touch)
- [X] T017 [US2] During pointer move: update playhead position continuously using T007 (visual feedback) in `www/script.js`
- [X] T018 [US2] When scrubbing starts during playback: pause playback while dragging in `www/script.js`
- [X] T019 [US2] On release: commit final scrub position (T006) and resume playback if it was playing in `www/script.js`
- [X] T020 [US2] Ensure drag-to-scrub does not scroll the page unexpectedly on mobile (use appropriate event prevention in `www/script.js`)
- [X] T021 [US2] Manual validation of US2 using `specs/004-waveform-scrub/quickstart.md` step 5 (drag portion)

**Checkpoint**: US2 is functional and independently demoable (in addition to US1).

---

## Phase 5: User Story 3 - Scrub does not break normal controls (Priority: P3)

**Goal**: Existing play/stop/volume and reverse playback still behave correctly after seeking/scrubbing.

**Independent Test**: Seek/scrub, then use play normal/reverse, stop, and volume; verify no regressions.

- [X] T022 [US3] Verify Stop behavior after seek/scrub (position reset semantics unchanged unless explicitly desired) in `www/script.js`
- [X] T023 [US3] Verify volume changes still apply after seek/scrub in `www/script.js`
- [X] T024 [US3] Ensure seek/scrub works during reverse playback and reverse continues from new position in `www/script.js`
- [X] T025 [US3] Ensure playhead keeps tracking during playback (normal and reverse) using existing playback update loop in `www/script.js`
- [ ] T026 [US3] Manual validation of US3 using `specs/004-waveform-scrub/quickstart.md` steps 6–7 plus stop/volume checks

**Checkpoint**: US1–US3 all pass manual acceptance scenarios.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Cleanup, performance, i18n completeness, and documentation alignment.

- [ ] T027 [P] Ensure no console errors across all interactions (seek, scrub, reverse) in browser devtools while testing `www/`
- [ ] T028 [P] Verify touch ergonomics on mobile viewport (drag vs scroll, hit targets) and adjust CSS if needed in `www/style.css`
- [ ] T029 Confirm `specs/004-waveform-scrub/contracts/ui-contract.md` still matches final behaviors (no drift)
- [ ] T030 Run full manual validation checklist in `specs/004-waveform-scrub/quickstart.md` end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- Phase 1 (Setup): no dependencies
- Phase 2 (Foundational): depends on Phase 1
- Phase 3 (US1): depends on Phase 2
- Phase 4 (US2): depends on Phase 2 (and should not require US1, but can reuse the same helpers)
- Phase 5 (US3): depends on Phases 3–4 (because it validates integration/regressions)
- Phase 6 (Polish): depends on desired user stories being complete

### User Story Dependencies

- US1 (P1): can be implemented first as MVP
- US2 (P2): builds on the same mapping/seek primitives as US1
- US3 (P3): ensures regression-free integration (stop/volume/reverse + playhead tracking)

## Parallel Opportunities

- T001 and T002 can be done in parallel.
- T007 can be done in parallel with T004–T006 once waveform draw functions are located.
- T013 (i18n strings) can be done in parallel with T012 (empty-state guard).
- In Polish, T027 and T028 are parallel.

## Parallel Example: User Story 1

```text
Task: T009 [US1] Add tap/click handling on waveform canvas in www/script.js
Task: T013 [P] [US1] Add EN/FR i18n strings for the empty-state message in www/i18n.js
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2
2. Implement Phase 3 (US1)
3. Stop and validate US1 via `specs/004-waveform-scrub/quickstart.md`

### Incremental Delivery

- Add US2 next for precise scrubbing
- Add US3 last for regression checks and reverse-playback correctness
