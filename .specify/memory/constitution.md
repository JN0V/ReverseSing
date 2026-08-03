<!--
Sync Impact Report

- Version change: TODO(PREVIOUS_VERSION_UNKNOWN) -> 1.0.0
- Modified principles: Template placeholders -> ReverseSing-specific principles
- Added sections:
  - Additional Constraints
  - Development Workflow
- Removed sections: None
- Templates requiring updates:
  - Updated: .specify/templates/plan-template.md
  - Pending: None
- Deferred items: None
-->

# ReverseSing Constitution

## Core Principles

### I. Local-First & Privacy-First

ReverseSing MUST keep user audio recordings local to the device by default.

- **No tracking / ads**: The app MUST NOT add analytics, trackers, or ad SDKs.
- **Offline friendly**: Features MUST work without a network connection.
- **Permissions discipline**: Request only what is required (microphone). Any new
permission MUST be explicitly justified in the feature spec.

### II. Web-First Source of Truth

All feature work MUST be implemented and validated in `www/` first.

- **Single codebase**: The web app in `www/` is the source of truth.
- **Capacitor packaging**: Android builds MUST be produced by syncing `www/`
  into the Capacitor project (e.g. `npm run sync`) rather than duplicating logic
  under `android/`.

### III. Reliability via Manual Acceptance Checks

Because this project is vanilla JS without an automated test harness,
contributors MUST run the manual acceptance checklist before opening a PR.

- **No console errors**: The app MUST run without console errors in the browser.
- **Core flows**: Recording, playback (normal + reverse), deletion, persistence
  MUST be re-verified.
- **Cross-platform**: If a change affects storage/audio/permissions, it MUST be
  tested on Android (Capacitor) in addition to web.

### IV. Internationalization is a Product Feature

User-visible strings MUST be translated (EN/FR) using the existing i18n system.

- **No hardcoded UI strings**: New UI text MUST be added to `www/i18n.js`.
- **README updates**: Adding a language MUST be documented in `README.md`.

### V. Keep It Simple (Vanilla JS)

ReverseSing MUST remain lightweight and easy to run.

- **No build step required**: Changes SHOULD keep the app runnable via a simple
  static HTTP server.
- **Dependencies**: Adding runtime dependencies MUST be strongly justified.
- **Maintainability**: Prefer small, readable functions and clear UI behavior.

## Additional Constraints

- **Compatibility**: Changes MUST not break the basic web experience on modern
  evergreen browsers.
- **Audio formats**: Any changes to recording/playback MUST preserve existing
  behavior (current MediaRecorder blob type and AudioContext decoding), unless
  a migration plan is included.
- **Storage**: Persistence MUST work on both platforms:
  - Web: localStorage-based persistence
  - Mobile: Capacitor Filesystem-based persistence

## Development Workflow

- **Branching**: Work SHOULD happen on a feature branch (e.g. `feature/my-feature`).
- **Code style**: Follow `CONTRIBUTING.md` (English text, indentation rules,
  naming conventions).
- **Pre-PR checks**: Before submitting:
  - Web app works in browser
  - Mobile responsive design works
  - EN/FR both work
  - Recording + normal/reverse playback works
  - Storage persistence works
  - No console errors
- **Release cadence**: Releases are event-driven (feature/bugfix based) and MUST
  follow semantic versioning; update `CHANGELOG.md` and tag releases (e.g.
  `v1.0.0`).

## Governance

This constitution supersedes local conventions and MUST be checked during code
review.

- **Amendments**: Any contributor MAY propose an amendment by updating this file
  in the same PR as the behavior change (or a dedicated PR).
- **Versioning policy**: Constitution version MUST follow semantic versioning.
  - **MAJOR**: Removes/rewrites a core principle or changes governance in a
    backwards-incompatible way.
  - **MINOR**: Adds a new principle/section or materially tightens constraints.
  - **PATCH**: Clarifies wording without changing intent.
- **Compliance review**: Reviewers MUST verify:
  - Local-first privacy stance is preserved.
  - `www/` remains the source of truth.
  - Manual acceptance checks were performed.
  - i18n coverage for user-facing strings.
  - Release notes updated when applicable.

**Version**: 1.0.0 | **Ratified**: 2025-12-13 | **Last Amended**: 2025-12-13
