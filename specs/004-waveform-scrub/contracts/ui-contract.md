# UI Contract: Waveform Scrub (Seek)

**Feature**: `004-waveform-scrub`

This feature does not add a network API. This document describes expected UI
behaviors/events as a contract for implementation and manual testing.

## User Actions

- **Tap waveform**: choose playback position.
- **Drag waveform**: scrub playback position.

## Behaviors

- **Seek during playback**: permitted; playback continues from new position.
- **Drag-to-scrub**:
  - If playback is running: pause during drag, resume on release.
  - Playhead follows pointer during drag.
- **Reverse playback**:
  - Seek/scrub is permitted; reverse playback continues from new position.

## Error/Empty States

- If no recording is selected and the user taps/drags waveform:
  - The app must prevent seeking and show a clear user-facing message.

## i18n

If new user-facing strings are introduced (e.g., a toast/message when no
recording is selected), they must be added in both EN and FR.
