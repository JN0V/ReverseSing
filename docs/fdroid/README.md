<!-- workline
sources: [docs/fdroid/FDROID_SUBMISSION.txt, docs/fdroid/FDROID_SUBMIT_NOW.md, fdroid-metadata.yml, SIGNING_RELEASE.md]
checked: 0747261
-->
# F-Droid submission material

Working notes kept for whenever the F-Droid submission is picked up again.

## Status

**Not submitted.** As of 2026-08-12, `com.jn0v.reversesing` is not on F-Droid —
`https://f-droid.org/en/packages/com.jn0v.reversesing/` returns 404.

This matters when reading the two files below: they were written on 2025-10-24
and describe everything as ready to go. That was true of the repository, and
still is; it is the submission itself that never happened. Do not read their
green check marks as "this is done".

## Files

| File | What it is |
|---|---|
| `FDROID_SUBMISSION.txt` | The text to paste into the RFP issue |
| `FDROID_SUBMIT_NOW.md` | Step-by-step procedure, expected timeline, troubleshooting |

The submission itself goes to <https://gitlab.com/fdroid/rfp/-/issues/new>.

## Related

- `../../fdroid-metadata.yml` — build metadata template
- `../../metadata/` — fastlane metadata and screenshots (EN + FR)
- `../../SIGNING_RELEASE.md` — release signing setup

Note that F-Droid builds from source and signs with its own key, so the release
keystore is not needed for an F-Droid publication — only for the APKs published
here on GitHub Releases.
