# Implementation Plan: Waveform Scrub (Seek)

**Branch**: `004-waveform-scrub` | **Date**: 2025-12-13 | **Spec**: `specs/004-waveform-scrub/spec.md`
**Input**: Feature specification from `/specs/004-waveform-scrub/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.windsurf/workflows/speckit.plan.md` for the execution workflow.

## Summary

Add interactive waveform seeking/scrubbing so users can change playback position
by tapping/dragging on the waveform, with a persistent playhead that follows
playback. Scrubbing works during playback and during reverse playback.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: JavaScript (vanilla) + Web Platform APIs; Node.js 20+ for tooling/scripts  
**Primary Dependencies**: Web Audio API, MediaRecorder API, Capacitor 7 (`@capacitor/*`)  
**Storage**: Local-only (Web: localStorage; Mobile: Capacitor Filesystem)  
**Testing**: Manual acceptance checks (no automated test harness)  
**Target Platform**: Modern evergreen browsers + Android (Capacitor wrapper)
**Project Type**: Web app (`www/`) packaged for Android via Capacitor  
**Performance Goals**: Responsive UI interactions; smooth playhead updates during playback  
**Constraints**: Local-first/privacy-first, offline-friendly, no build step, minimal dependencies  
**Scale/Scope**: Single-device usage; dozens of recordings; typical recording durations (seconds-minutes)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Gate 1 (Local-first): Feature MUST not upload audio; MUST keep recordings local.
- Gate 2 (Web-first): Implement and validate in `www/` first; Android is packaging via sync.
- Gate 3 (Manual acceptance): Verify no console errors; test seek/scrub in normal + reverse.
- Gate 4 (i18n): Any new user-visible labels/messages MUST be available in EN/FR.
- Gate 5 (Simplicity): No build tooling introduced; no new heavy dependencies.

Status: PASS (feature fits constraints; no new permissions required).

## Project Structure

### Documentation (this feature)

```text
specs/004-waveform-scrub/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
www/
├── index.html
├── style.css
├── script.js
├── i18n.js
└── storage.js

android/                 # Capacitor-generated native project
capacitor.config.json
package.json
```

**Structure Decision**: Keep all feature logic in `www/` (vanilla JS). Android
build consumes `www/` via Capacitor sync; do not duplicate logic under `android/`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
