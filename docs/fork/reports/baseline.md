# Phase 0 Readiness & Baseline Report

- **Date:** 2026-11-28
- **Controlling specification:** `FORK_MASTER_PLAN.md` (v3.0)
- **Upstream reference:** `https://github.com/Sanuu7/AndroidHarness` (`main`)
- **Workspace commit:** Uninitialized git working tree (prepared for initial GitHub commit)

## Environment Facts

| Tool / Component | Version / Availability | Notes |
|---|---|---|
| Node.js | `v22.23.5` | Verified via `node -v` |
| npm | `10.9.9` | Verified via `npm -v` |
| git | `2.34.1` | Verified via `git --version`; `.git` not yet initialized |
| JDK / Gradle / Android SDK | `NOT VERIFIED` | Not present in web workbench sandbox |
| `Sanuu7/AndroidHarness` checkout | `NOT PRESENT` | Must be inspected in user's local fork checkout |

## Baseline Verification Results

| Target | Command | Status | Summary |
|---|---|---|---|
| Web workbench type-check | `npm run lint` (`tsc --noEmit`) | **PASS** | Zero TypeScript errors |
| Web workbench bundle | `npm run build` (`vite build`) | **PASS** | Production bundle compiles cleanly |
| Android debug build | `./gradlew :app:assembleDebug` | **BLOCKED** | No Android/Gradle checkout in this workspace |
| Android unit tests | `./gradlew :app:testDebugUnitTest` | **BLOCKED** | No Android/Gradle checkout in this workspace |

## Phase 0 Exit Criteria Gap Analysis

Phase 0 **cannot** be marked `ACCEPTED` yet. Remaining items to complete inside the local `Sanuu7/AndroidHarness` fork checkout via Prompt 12.1:

1. Record `git remote -v`, branch, exact upstream/fork commit SHAs, tags, and `git status --short`.
2. Record actual JDK, Gradle wrapper, Android SDK, NDK, and CMake versions.
3. Run `./gradlew :app:assembleDebug` and `./gradlew :app:testDebugUnitTest` and report exact output honestly.
4. Map the real Android request path, tool registry/dispatch, MCP client, approvals, execution backends, workspace boundaries, persistence, and permissions using verified source paths and symbols.
5. Populate `docs/fork/product/feature-inventory.md` with discovered upstream subsystems (all initialized to `UNDECIDED / PRESERVE`).
6. Present Phase 0 findings to the user and await explicit approval before starting Phase 1.
