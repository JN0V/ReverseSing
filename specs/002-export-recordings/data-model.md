# Data Model: Export Recording as File

## Entities

### Recording

- **id**: string (unique)
- **name**: string (user-facing)
- **duration**: number (seconds)
- **timestamp**: number (ms since epoch)
- **audio**: stored as a native blob/file in the app’s storage (current MIME `audio/webm`)

### ExportedFile

- **recordingId**: string (links to Recording)
- **filename**: string (sanitized, deterministic)
- **mimeType**: string (`audio/webm`)
- **extension**: string (`.webm`)
- **destination**:
  - Web: browser download
  - Android: app-created file under a Documents-accessible location (scoped to app on Android 11+)

## Derived Fields / Rules

- **Filename rule**: `ReverseSing_<recording-name>_<YYYY-MM-DD_HH-mm-ss>.webm`
- **Sanitization rule**: remove/replace characters that are invalid for filenames; collapse whitespace; ensure non-empty fallback name.

## State / Lifecycle

- Export does not modify Recording state.
- Export may fail (no selection, storage read error, filesystem write error) and must surface a user-facing error.
