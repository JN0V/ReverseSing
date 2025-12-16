# Implementation Plan: Export Recording as File

**Branch**: `002-export-recordings` | **Date**: 2025-12-14 | **Spec**: `specs/002-export-recordings/spec.md`
**Input**: Feature specification from `specs/002-export-recordings/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.windsurf/workflows/speckit.plan.md` for the execution workflow.

## Summary

Add an Export action for the currently selected recording. The export MUST stay local/offline and MUST export the native recording format (current extension: `.webm`) without transcoding. On Web, export triggers a direct download. On Android (Capacitor), export writes a `.webm` file with a deterministic name and shows a success message, using Capacitor Filesystem without introducing new runtime permissions (the Documents target may be app-scoped depending on Android version).

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: JavaScript (ES Modules), Android (Gradle/Java 17)  
**Primary Dependencies**: Vanilla JS, Web APIs (MediaRecorder/WebAudio), Capacitor  
**Storage**: Web: localStorage; Mobile: Capacitor Filesystem  
**Testing**: Manual acceptance checklist (no automated test harness)  
**Target Platform**: Web (browser) + Android (Capacitor)
**Project Type**: Web app in `www/` packaged as Android app via Capacitor  
**Performance Goals**: Fast UI response; export should complete in seconds for typical recordings  
**Constraints**: Offline-first; privacy-first (no uploads); no new runtime deps; no new permissions unless justified; web-first source of truth  
**Scale/Scope**: Personal/offline app; support many recordings but keep UI responsive

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Local-First & Privacy-First**: PASS (export stays local; no uploads)
- **Web-First Source of Truth**: PASS (implement export in `www/`, use Capacitor APIs via `window` globals)
- **Reliability via Manual Acceptance Checks**: PASS (add/extend manual quickstart scenarios)
- **Internationalization**: PASS (any new labels/messages must be in `www/i18n.js` EN/FR)
- **Keep It Simple (Vanilla JS)**: PASS (no build step, no new runtime dependencies)

## Project Structure

### Documentation (this feature)

```text
specs/002-export-recordings/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
```text
www/
├── index.html
├── style.css
├── script.js
├── i18n.js
├── storage.js
└── modules/
    ├── app.js
    ├── recordings.js
    ├── playback.js
    └── ...

android/
└── ... (Capacitor Android project; Gradle Java 17 overrides live here)

specs/
└── 002-export-recordings/
    ├── spec.md
    ├── plan.md
    ├── research.md
    ├── data-model.md
    ├── quickstart.md
    └── contracts/
        └── ui-contract.md
```

**Structure Decision**: Implement export behavior in `www/` (web-first source of truth). Android packaging remains a Capacitor sync/build concern; only add minimal wiring needed for export destination on Android.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations.
