# Feature Specification: Waveform Scrub (Seek)

**Feature Branch**: `004-waveform-scrub`  
**Created**: 2025-12-13  
**Status**: Draft  
**Input**: User description: "Allow users to seek/scrub playback by interacting with the waveform"

## Clarifications

### Session 2025-12-13

- Q: Should scrub/tap-to-seek work during playback? → A: Yes, it works during playback and playback continues from the new position.
- Q: What should happen during drag-to-scrub? → A: Pause during drag, then resume from the new position on release.
- Q: Should scrub work during reverse playback? → A: Yes, scrubbing changes the position and reverse playback continues from that position.
- Q: Should the waveform show a persistent playhead cursor after seeking? → A: Yes, show a playhead cursor indicating playback position and it follows playback.
- Q: How should the playhead behave during drag-to-scrub? → A: The playhead follows the drag in real time and stays at the final position on release.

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

### User Story 1 - Seek by tapping the waveform (Priority: P1)

As a user, I want to tap the waveform to jump to a different position in the
recording so I can quickly replay interesting parts.

**Why this priority**: It improves usability during playback and makes the
waveform interactive.

**Independent Test**: Start playback, tap near the end of the waveform, and
verify playback continues from near the end.

**Acceptance Scenarios**:

1. **Given** a recording is selected and ready to play, **When** I tap a point
   on the waveform, **Then** playback position changes accordingly.
2. **Given** playback is currently running, **When** I tap a point on the
   waveform, **Then** playback continues from the new position.
3. **Given** playback is stopped, **When** I tap a point on the waveform,
   **Then** the next playback starts from that selected position.

---

### User Story 2 - Scrub by dragging on the waveform (Priority: P2)

As a user, I want to drag on the waveform to scrub through the recording so I
can locate a precise moment.

**Why this priority**: Dragging is more precise than tapping and works well on
touch devices.

**Independent Test**: While audio is paused or playing, drag across the waveform
and verify the position updates smoothly.

**Acceptance Scenarios**:

1. **Given** a recording is selected, **When** I drag my finger/mouse along the
   waveform, **Then** the playback position updates to follow my drag.
2. **Given** I am dragging on the waveform, **When** my pointer moves,
   **Then** the playhead indicator follows my drag position.
3. **Given** playback is currently running, **When** I start dragging, **Then**
   playback pauses while I drag.
4. **Given** I release the drag, **When** playback resumes/continues, **Then**
   playback continues from the last selected position.

---

### User Story 3 - Scrub does not break normal controls (Priority: P3)

As a user, I want the existing play/stop/volume controls to keep working
normally with the new waveform interactions.

**Why this priority**: Avoid regressions in core playback experience.

**Independent Test**: Use play normal/reverse, stop, and volume after scrubbing
and verify everything behaves correctly.

**Acceptance Scenarios**:

1. **Given** I scrub to a new position, **When** I press Stop, **Then** playback
   stops as expected.
2. **Given** I scrub to a new position, **When** I adjust volume, **Then** the
   volume changes as expected.
3. **Given** reverse playback is active, **When** I seek/scrub on the waveform,
   **Then** reverse playback continues from the newly chosen position.

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

- What happens when the user interacts with waveform but no recording is
  selected?
- What happens when the user scrubs beyond the start/end?
- What happens on very short recordings (1-2 seconds)?
- What happens if the user scrubs while reverse playback is active?
- What happens on mobile touch (drag vs scroll gestures)?
- What happens if the audio context is not initialized yet?

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: The system MUST allow the user to choose a playback position by
  interacting with the waveform.
- **FR-002**: The system MUST support both tap-to-seek and drag-to-scrub.
- **FR-002a**: The system MUST allow seeking/scrubbing during playback and MUST
  continue playback from the newly selected position.
- **FR-002b**: During drag-to-scrub, the system MUST pause playback while the
  user is dragging, and MUST resume playback from the chosen position when the
  user releases.
- **FR-002c**: The system MUST support seeking/scrubbing during reverse playback
  and MUST continue reverse playback from the newly selected position.
- **FR-002d**: The system MUST display a persistent visual indicator (playhead)
  of the current playback position on the waveform and MUST update it as
  playback progresses.
- **FR-002e**: During drag-to-scrub, the system MUST update the playhead
  position continuously to follow the user’s drag, and MUST keep the playhead at
  the final position after release.
- **FR-003**: The system MUST prevent waveform seeking when no recording is
  selected and MUST provide a clear user-facing message.
- **FR-004**: The system MUST keep existing playback controls functional
  (play/stop/volume, normal and reverse playback).
- **FR-005**: The system MUST behave correctly on both desktop and mobile touch
  devices.
- **FR-006**: The system MUST ensure any new user-visible labels/messages are
  available in English and French.

### Key Entities *(include if feature involves data)*

- **Waveform**: A visual representation of the selected recording’s audio.
- **Playback Position**: The current point in the recording that will play next.
- **Scrub Interaction**: A user gesture (tap/drag) that sets the playback
  position.

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: A user can seek to a desired point in under 5 seconds using the
  waveform.
- **SC-002**: Scrubbing does not introduce console errors.
- **SC-003**: Existing playback controls continue to work after seeking.
- **SC-004**: Seeking works on both desktop (mouse) and mobile (touch).
- **SC-005**: After seeking, the user can visually confirm the current position
  via the playhead cursor.
