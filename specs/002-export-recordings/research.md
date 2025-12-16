# Research: Export Recording as File

## Decision: Export format

- **Decision**: Export in the native recording format used by the app (current: `.webm`, MIME `audio/webm`).
- **Rationale**: Avoids transcoding complexity and new dependencies; aligns with offline/privacy constraints.
- **Alternatives considered**:
  - WAV (high compatibility but large files + conversion)
  - MP3/M4A (more compatible/smaller but requires encoding/transcoding)

## Decision: Where to export (Android)

- **Decision**: Write exported files to an app-accessible Documents location (Capacitor Filesystem `Directory.Documents` / equivalent) and show a success message.
- **Rationale**: Keeps files local, user-visible, and does not require networking.
- **Notes**:
  - Capacitor Filesystem docs: `Directory.Documents` on Android 11+ is scoped to the app (app-created files/folders).
  - On Android 10 and older, using `Directory.Documents` may require legacy storage permissions (`READ_EXTERNAL_STORAGE` / `WRITE_EXTERNAL_STORAGE`), but modern devices generally rely on scoped storage.

## Decision: Export behavior (Web)

- **Decision**: Trigger a direct browser download using an Object URL.
- **Rationale**: Most intuitive web export, no server needed.

## Decision: Filename scheme

- **Decision**: `ReverseSing_<recording-name>_<YYYY-MM-DD_HH-mm-ss>.webm` with safe filename sanitization.
- **Rationale**: Human-readable and collision-resistant.
