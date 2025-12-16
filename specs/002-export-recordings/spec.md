# Feature Specification: Export Recording as File

**Feature Branch**: `002-export-recordings`  
**Created**: 2025-12-13  
**Status**: Draft  
**Input**: User description: "Allow users to export a recording as an audio file"

## Clarifications

### Session 2025-12-14

- Q: Which export format should be used (native vs transcoded)? → A: Export the native recording format (current app recordings are exported as `.webm`); no WAV/MP3 conversion in the first iteration.
- Q: What should the exported filename be? → A: Use `ReverseSing_<recording-name>_<YYYY-MM-DD_HH-mm-ss>.webm` (with safe filename sanitization).
- Q: Where should the Export action appear in the UI? → A: A single Export action in the selected recording / player section.
- Q: On Android, what should Export do? → A: Write a file to a user-accessible Documents location (or equivalent) and show a success message.
- Q: On Web, what should Export do? → A: Trigger a direct file download of the native `.webm`.

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - Export an existing recording (Priority: P1)

As a user, I want to export a recording as an audio file so I can keep it,
send it manually, or import it into other tools.

**Why this priority**: Export unlocks reuse of recordings outside the app.

**Independent Test**: Create a new recording, select it, export it, and confirm
an audio file is produced and accessible outside the app.

**Acceptance Scenarios**:

1. **Given** I have at least one saved recording, **When** I select it and tap
   “Export”, **Then** I receive a file representing that recording.
2. **Given** I export a recording, **When** I reopen the app, **Then** the
   original recording remains available in my recordings list.

---

### User Story 2 - Export works offline and remains privacy-preserving (Priority: P2)

As a user, I want export to work offline and without uploading my audio
somewhere.

**Why this priority**: The project is local-first and offline friendly.

**Independent Test**: Enable airplane mode, export a recording, and confirm the
export succeeds without requiring network access.

**Acceptance Scenarios**:

1. **Given** my device is offline, **When** I export a recording, **Then** the
   export flow is still available and completes.
2. **Given** I export a recording, **When** I observe the app experience,
   **Then** I am not asked to sign up or upload content.

---

### User Story 3 - Export UI is translated (Priority: P3)

As a user, I want export-related UI text to be available in English and French.

**Why this priority**: The app is bilingual and user-facing strings must be
translated.

**Independent Test**: Switch language to EN/FR and verify export labels and
messages are translated.

**Acceptance Scenarios**:

1. **Given** the app is set to English, **When** I open recording actions,
   **Then** the export option is displayed in English.
2. **Given** the app is set to French, **When** I open recording actions,
   **Then** the export option is displayed in French.

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

- **No recording selected**: The app MUST block export and show a clear message.
- **Recording blob cannot be read/decoded**: The app MUST show a clear error message and MUST NOT crash.
- **User cancels**:
  - **Web**: If the user cancels the browser download prompt, the app MUST NOT change state and MUST NOT delete/alter any recordings.
  - **Android**: If the platform prompts the user and the user cancels (or denies) the action, the app MUST show a clear message and MUST NOT change state.
- **Many recordings**: Export MUST operate only on the selected recording and MUST NOT slow down the recordings list UI.
- **Device offline**: Export MUST still be available and succeed (or fail with a clear message) without requiring network.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: The system MUST provide an export action for a selected recording.
- **FR-002**: The system MUST prevent export when no recording is selected and
  MUST show a clear user-facing message.
- **FR-003**: The system MUST export without requiring a network connection.
- **FR-004**: The system MUST NOT upload audio as part of export.
- **FR-005**: The system MUST allow the user to cancel the export flow without
  modifying existing recordings.
- **FR-006**: The system MUST ensure all user-visible labels/messages introduced
  by this feature are available in English and French.
- **FR-007**: The system MUST export the recording in its native format (current exported file extension: `.webm`) and MUST NOT transcode to other formats in the first iteration.
- **FR-008**: The system MUST generate a user-friendly exported filename using `ReverseSing_<recording-name>_<YYYY-MM-DD_HH-mm-ss>.webm` and MUST sanitize the recording name to be a safe filename.
- **FR-009**: The system MUST provide the Export action in the selected recording / player section (single action, operates on the currently selected recording).
- **FR-010**: On Android, the system MUST export by writing a file using Capacitor Filesystem to a Documents location (or equivalent) WITHOUT introducing new runtime permissions; this may be an app-scoped Documents directory depending on Android version, and MUST show a clear success message when the file is created.
- **FR-011**: On Web, the system MUST export by triggering a direct file download of the native recording file.

### Key Entities *(include if feature involves data)*

- **Recording**: A user-created audio recording with a name, duration,
  timestamp, and locally stored audio data.
- **Exported File**: A file representation of a recording intended for use
  outside the app.

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: A user can export a recording in under 30 seconds starting from
  the recordings list (for a typical recording length, e.g. up to ~2 minutes).
- **SC-002**: Export succeeds (or fails with a clear message) without crashing
  the app.
- **SC-003**: Export works while offline.
- **SC-004**: No new untranslated UI text is introduced (EN/FR parity).
