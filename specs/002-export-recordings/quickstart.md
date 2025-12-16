# Quickstart: Export Recording as File

## Preconditions

- App runs in browser (web) and on Android via Capacitor.
- At least one recording exists.

## Manual Test Scenarios

### Scenario 1 (P1): Export on Web

1. Create a short recording.
2. Select the recording.
3. Tap Export.
4. Verify a download starts.
5. Verify the downloaded filename matches `ReverseSing_<name>_<YYYY-MM-DD_HH-mm-ss>.webm`.
6. Verify the file can be opened/played by a compatible player.

### Scenario 2 (P1): Export on Android

1. Create a short recording.
2. Select the recording.
3. Tap Export.
4. Verify a success message is shown.
5. Using a file manager, locate the exported file (Documents / app-created location).
6. Verify the file can be opened/played by a compatible player.

### Scenario 3 (P2): Offline

1. Enable airplane mode.
2. Export a recording.
3. Verify export still works.

### Scenario 4 (P1): No selection

1. Ensure no recording is selected.
2. Tap Export.
3. Verify an error message is shown and nothing crashes.

### Scenario 5 (P3): i18n

1. Switch language to EN.
2. Verify Export button/labels/messages are in EN.
3. Switch language to FR.
4. Verify Export button/labels/messages are in FR.
