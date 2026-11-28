# AndroidHarness Fork — Session Notes

> Keep under ~150 lines. Never store secrets, tokens, keystores, `local.properties`, or private workspace data here.

## Repository & Environment
- **Upstream target:** `https://github.com/Sanuu7/AndroidHarness` (`main`; not checked out in this web workspace)
- **Current workspace type:** Android Gradle project (Kotlin + Jetpack Compose + CMake/NDK)
- **Git state:** Not initialized (no `.git`, no remotes configured)
- **Verified host toolchain:** Java 25.0.4 (Android Studio JBR) · Gradle 9.3.1 (wrapper) · Android SDK 36 · NDK 27.2.12479018 · CMake 3.22.1

## Verification Summary
- `./gradlew :app:assembleDebug`: **FAIL** — compilation errors in upstream source (see Blockers)
- `./gradlew :app:testDebugUnitTest`: **FAIL** — same compilation errors block test compilation

## Android Architecture Map (Verified Paths)
- **Entry point:** `app/src/main/java/com/example/MainActivity.kt` → `HarnessApp` (Compose) → `HarnessViewModel`
- **Agent loop:** `HarnessViewModel.runAgentLoop()` (lines 349–442) → `LocalToolCallingEngine.executeNextStep()` (lines 50–74)
- **Provider abstraction:** `TextGenerator` interface (`TextGenerator.kt:17`) with implementations:
  - `LocalToolCallingEngine` (keyword router, `LOCAL_TOOL_LLM`)
  - `HttpGenerator` (OpenAI-compatible, `BYOK_CUSTOM`, `HttpGenerator.kt:25`)
  - `OnDeviceGenerator` (llama.cpp JNI, `ON_DEVICE_LLAMA`, `TextGenerator.kt:46`)
- **Tool registry:** `HarnessToolRegistry` (`HarnessToolRegistry.kt:26`) — 9 tools registered (lines 47–102)
- **Tool execution:** `HarnessToolRegistry.executeTool()` (line 114) dispatches to tool implementations
- **Approval/security:** `ApprovalGate` (`ApprovalGate.kt:16`) — suspends until user approves/denies; `ALLOWED_COMMANDS` allowlist (line 39) for `shell_exec`; `WorkspaceFs.resolve()` (line 45) blocks path traversal
- **Shell/execution:** `ProcessRunner` (`ProcessRunner.kt:16`) — `ProcessBuilder` wrapper, no shell, timeout, output cap
- **Workspace/files:** `WorkspaceFs` (`WorkspaceFs.kt:14`) — atomic writes, scoped to app-private directory
- **Persistence:** Room database (`HarnessDatabase.kt:18`) — Projects, Sessions, Messages, ToolCalls, WorkspaceFiles entities
- **Background execution:** Kotlin coroutines (`viewModelScope.launch`, `Dispatchers.IO`)

## MCP
- **Present:** NO — no MCP client or server implementation found in repository

## Existing Tests
- **Locations:** `app/src/test/java/com/example/` — `ExampleUnitTest.kt`, `ExampleRobolectricTest.kt`, `DiffPatchTest.kt`
- **Relevant coverage:** ToolCallParser parsing, PatchEngine diff/apply, WorkspaceFs path safety
- **Gaps:** No tests for agent loop, tool execution, approval gate, shell runner, git tools, model integration

## Desktop Integration Point
**Smallest plausible future integration point:** `TextGenerator` interface (`TextGenerator.kt:17`) + `LocalToolCallingEngine` as the agent loop driver.
**Reason:** The agent loop (`HarnessViewModel.runAgentLoop`) only depends on a `TextGenerator` to produce tool calls or final answers. A desktop companion could implement `TextGenerator` to relay model requests over the network, or the Android app could call a desktop-hosted `TextGenerator` via a new transport. This requires no changes to the tool registry, approval, or execution layers.

## Blockers / Risks
- **R-001:** Upstream source has compilation errors blocking build and tests:
  - `LocalToolCallingEngine.kt:387` — type mismatch `ExtractedToolCall` vs `String` in `approvalGate.request()`
  - `Models.kt:3` — unresolved reference `HarnessSettings` (circular import)
  - `HarnessApp.kt:113` — non-exhaustive `when` on `ProviderType` (missing `ON_DEVICE_LLAMA`)
  - `AgentWorkspaceScreen.kt:170` — smart cast impossible on delegated property
  - `AgentWorkspaceScreen.kt:440` — unresolved `OceanSuccess` color
  - `GitDiffsScreen.kt:176` — `val` reassignment
  - `HarnessViewModel.kt:70` — return type mismatch, unresolved `providerType`, StateFlow vs value confusion
  - `harness_llama.cpp:71-72` — llama.cpp API drift (`use_mmap`, `use_mlock` removed in v0.9.0)
- **R-002:** No git repository initialized — cannot verify commit history or upstream relationship
- **R-003:** Debug keystore missing (created locally for build attempt)

## Current Phase, Open Decisions & Blocking Risks
- **Current phase:** Phase 0 — Baseline / Reconnaissance (`COMPLETE WITH BLOCKERS`)
- **Open user decisions:** `D-0001` through `D-0009` all `PENDING` (resolve during Phase 2)
- **Preserved features:** All discovered features `UNDECIDED / PRESERVE` (default enforced)
- **Blocking risk for Phase 0:** R-001 (upstream compilation failures)

```text
HANDOFF
Date: 2026-11-28
Phase / work item: Phase 0 — Baseline / Reconnaissance
Branch / commit: Uninitialized git repository (no commits)
Done:
- Inspected AndroidHarness fork at C:\Users\deep\Downloads\Harness--main\Harness--main
- Recorded toolchain: Java 25.0.4, Gradle 9.3.1, Android SDK 36, NDK 27.2.12479018, CMake 3.22.1
- Mapped Android architecture: entry point, agent loop, provider abstraction, tool registry, tool execution, approval/security, shell/execution, workspace/files, persistence, background execution
- Identified 9 tools in HarnessToolRegistry: read_file, write_file, apply_patch, list_directory, search_code, shell_exec, git_status, git_diff, doctor_diagnostics
- Confirmed no MCP implementation present
- Identified desktop integration point: TextGenerator interface + LocalToolCallingEngine
Verification:
- ./gradlew :app:assembleDebug → FAIL (compilation errors in upstream source)
- ./gradlew :app:testDebugUnitTest → FAIL (same compilation errors)
Diff review: N/A — no changes made to application code
Status board: Phase 0 = COMPLETE WITH BLOCKERS; all other phases NOT STARTED
User decisions needed: None for Phase 0; D-0001…D-0009 deferred to Phase 2
Risks/blockers: R-001 (upstream compilation failures), R-002 (no git repo), R-003 (keystore)
Next: User reviews Phase 0 report and decides whether to proceed to Phase 1 (spike) or fix upstream compilation errors first
```