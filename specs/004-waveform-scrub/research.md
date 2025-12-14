# Research: Waveform Scrub (Seek)

**Feature**: `004-waveform-scrub`
**Date**: 2025-12-13

## Decisions

- **Decision**: Keep the current tech stack (vanilla JavaScript in `www/`, Web Audio API, Canvas).
  - **Rationale**: Matches project constitution (simplicity, no build step, minimal deps).
  - **Alternatives considered**:
    - Add a waveform rendering library (rejected: heavier deps, not needed).

- **Decision**: Scrub (seek) is supported during playback and reverse playback.
  - **Rationale**: Consistent mental model and better UX.

- **Decision**: Drag-to-scrub pauses playback while dragging and resumes on release.
  - **Rationale**: Standard UX, avoids accidental audio bursts while scrubbing.

- **Decision**: Show a persistent playhead that tracks playback position.
  - **Rationale**: Scrubbing must be visually confirmable.

## Best Practices (for this project)

- **Pointer handling**: Treat tap as a short pointer interaction; treat drag as a pointer move
  interaction with capture, especially on mobile.
- **Time mapping**: Map waveform x-position proportionally to recording duration.
- **Resilience**: Clamp to `[0, duration]` and handle very short recordings.
- **No regressions**: Ensure stop/volume continue to work after seeking.

## Open Questions

None. Clarifications were resolved in `spec.md`.
