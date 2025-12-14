# Quickstart: Waveform Scrub (Seek)

**Feature**: `004-waveform-scrub`

## Run (Web)

From repository root:

- Serve `www/` with any HTTP server
  - Example: `python3 -m http.server 8000`

Open: `http://localhost:8000/www/`

## Validate (Manual)

1. Record a short audio sample.
2. Select the recording.
3. Press Play (normal).
4. Tap near the end of the waveform:
   - Playback continues from the tapped position.
5. Drag on the waveform while playing:
   - Playback pauses during drag.
   - Playhead follows the drag.
   - On release, playback resumes from the new position.
6. Press Reverse playback.
7. Tap/drag on the waveform:
   - Reverse playback continues from the selected position.

## Expected

- No console errors.
- Existing controls (Stop, Volume) still work after seeking.
- Any new UI labels are available in EN/FR.
