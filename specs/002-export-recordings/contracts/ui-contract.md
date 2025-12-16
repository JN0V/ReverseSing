# UI Contract: Export Recording as File

## Entry Points

- **Export action location**: Selected recording / player section.

## Preconditions

- A recording is selected.

## User Flows

### Flow: Export selected recording

- **When** user taps Export
- **Then** the app exports the selected recording:
  - **Web**: triggers direct download of the native `.webm` file
  - **Android**: writes a `.webm` file using Capacitor Filesystem to a Documents location (or equivalent) without introducing new runtime permissions (may be app-scoped depending on Android version) and shows success

## Error States

- **No selection**: show a clear message; do not attempt export.
- **Read/decode failure**: show a clear message; do not crash.
- **Write failure** (Android): show a clear message.
- **User cancels/denies export** (Android): show a clear message; no app state change.
- **User cancels browser download** (Web): no app state change.

## i18n Requirements

- Any new label/message must exist in `www/i18n.js` for EN and FR.
