# Data Model: Waveform Scrub (Seek)

**Feature**: `004-waveform-scrub`
**Date**: 2025-12-13

## Entities

### Recording

Represents a user-created recording that can be played and scrubbed.

- **id**: unique identifier
- **name**: user-visible name
- **durationSeconds**: total duration (seconds)
- **timestamp**: creation time
- **audioData**: locally stored audio payload (in-memory decoded buffer for playback)

### PlaybackSession

Represents the current playback context for the selected recording.

- **recordingId**: currently selected recording
- **mode**: `normal` | `reverse`
- **isPlaying**: boolean
- **positionSeconds**: current playhead position (seconds)

### ScrubInteraction

Represents an in-progress user gesture on the waveform.

- **isScrubbing**: boolean
- **startedWhilePlaying**: boolean
- **targetPositionSeconds**: the position selected by the gesture

## State Transitions

- Selecting a recording creates/updates `PlaybackSession`.
- Tap-to-seek updates `positionSeconds`.
- Drag-to-scrub updates `targetPositionSeconds` continuously; on release commits to
  `positionSeconds`.
- If playback was running when drag started, playback pauses during scrubbing and resumes
  from the committed position on release.
