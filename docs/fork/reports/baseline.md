# Phase 0 Reconnaissance Report

## Status
COMPLETE WITH BLOCKERS

## Repository Baseline
- **Branch:** (none — git not initialized)
- **HEAD:** (none — no commits)
- **Working tree:** Clean (no uncommitted changes visible)
- **Remote:** (none configured)
- **Last commit:** N/A

## Toolchain
- **JDK:** openjdk 25.0.4 (Android Studio JBR at `C:\Program Files\Android\Android Studio\jbr`)
- **Gradle:** 9.3.1 (wrapper generated via `gradle wrapper --gradle-version 9.3.1`)
- **Android SDK:** 36 (`C:\Users\deep\AppData\Local\Android\Sdk`)
- **NDK:** 27.2.12479018
- **CMake:** 3.22.1
- **Other relevant versions:**
  - Kotlin 2.2.10 (from libs.versions.toml)
  - AGP 9.1.1
  - Compose BOM 2024.09.00
  - Room 2.7.0
  - llama.cpp v0.9.0 (pinned in CMakeLists.txt)

## Baseline Build
**Command:** `./gradlew :app:assembleDebug --no-daemon`
**Result:** FAIL
**Exit status:** 1
**Important output:**
```
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/java/com/example/domain/agent/LocalToolCallingEngine.kt:387:46 Argument type mismatch: actual type is 'ExtractedToolCall', but 'String' was expected.
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/java/com/example/domain/agent/LocalToolCallingEngine.kt:387:61 Syntax error...
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/java/com/example/domain/model/Models.kt:3:33 Unresolved reference 'HarnessSettings'.
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/java/com/example/ui/HarnessApp.kt:113:44 'when' expression must be exhaustive. Add the 'ON_DEVICE_LLAMA' branch or an 'else' branch.
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/java/com/example/ui/screens/AgentWorkspaceScreen.kt:170:31 Smart cast to 'ApprovalGate.Pending' is impossible...
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/java/com/example/ui/screens/AgentWorkspaceScreen.kt:440:71 Unresolved reference 'OceanSuccess'.
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/java/com/example/ui/screens/GitDiffsScreen.kt:176:42 'val' cannot be reassigned.
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/java/com/example/ui/viewmodel/HarnessViewModel.kt:70:17 Return type mismatch...
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/cpp/harness_llama.cpp:71:13: error: no member named 'use_mmap' in 'llama_model_params'
e: file:///C:/Users/deep/Downloads/Harness--main/Harness--main/app/src/main/cpp/harness_llama.cpp:72:13: error: no member named 'use_mlock' in 'llama_model_params'
```
**Classification:** Source-related (upstream compilation errors) — not environmental or dependency-related.

## Baseline Unit Tests
**Command:** `./gradlew :app:testDebugUnitTest --no-daemon`
**Result:** FAIL
**Exit status:** 1
**Important output:** Same compilation errors as build — test compilation fails before any tests run.

## Android Architecture

### Entry point
- `app/src/main/java/com/example/MainActivity.kt:14` — `MainActivity` extends `ComponentActivity`, sets content to `HarnessApp` with `HarnessViewModel`

### Agent request path
1. User enters prompt in `AgentWorkspaceScreen` → `HarnessViewModel.sendPrompt()` (line 316)
2. `HarnessViewModel.runAgentLoop()` (line 349) launches coroutine
3. Calls `LocalToolCallingEngine.executeNextStep()` (line 360) with prompt, step number, previous tool calls, settings
4. Engine routes by keyword (LOCAL_TOOL_LLM) or delegates to `TextGenerator` (BYOK_CUSTOM, ON_DEVICE_LLAMA)
5. Tool calls execute via `HarnessToolRegistry.executeTool()` → `WorkspaceFs` / `ProcessRunner` / git
6. Results persisted to Room via DAOs, UI updated via StateFlow

### Agent loop
- `app/src/main/java/com/example/domain/agent/LocalToolCallingEngine.kt:50` — `executeNextStep()` drives multi-step tool loops
- `HarnessViewModel.runAgentLoop()` (lines 349–442) orchestrates steps, persists tool calls, updates messages
- Max steps configurable via `HarnessSettings.maxAutonomousIterations` (default 6)

### Provider abstraction
- `app/src/main/java/com/example/domain/agent/TextGenerator.kt:17` — interface with `complete(messages, maxTokens): LlmClient.Reply`
- Implementations:
  - `LocalToolCallingEngine` (keyword router, no LLM) — `LOCAL_TOOL_LLM`
  - `HttpGenerator` (OpenAI-compatible HTTP) — `BYOK_CUSTOM` — `HttpGenerator.kt:25`
  - `OnDeviceGenerator` (llama.cpp JNI) — `ON_DEVICE_LLAMA` — `TextGenerator.kt:46`

### Tool registry
- `app/src/main/java/com/example/domain/tools/HarnessToolRegistry.kt:26` — `HarnessToolRegistry` class
- 9 tools registered (lines 47–102):
  1. `read_file` — reads UTF-8 text file (512 KB limit)
  2. `write_file` — writes full content atomically
  3. `apply_patch` — applies unified diff with fuzz tolerance
  4. `list_directory` — lists workspace tree (depth-limited)
  5. `search_code` — searches file contents on disk
  6. `shell_exec` — runs one allowlisted command (no shell, timeout, output cap)
  7. `git_status` — runs `git status --porcelain`
  8. `git_diff` — runs `git diff` with untracked files
  9. `doctor_diagnostics` — runs health checks (fs, index, patch, shell, git)

### Tool execution
- `HarnessToolRegistry.executeTool()` (line 114) — suspends on `Dispatchers.IO`, dispatches by tool name
- Each tool implementation catches exceptions and returns `ExecutionResult(status, outputText, diffContent?)`
- `shell_exec` uses `ProcessRunner.run()` (line 328) — direct `ProcessBuilder`, no shell metacharacters allowed
- `git_status` / `git_diff` use configurable `gitCommand` lambda (default "git")

### Approval/security
- `app/src/main/java/com/example/domain/agent/ApprovalGate.kt:16` — `ApprovalGate` class
- `request(toolName, argumentsJson)` suspends until `approve()` or `deny()` called
- Used by `LocalToolCallingEngine.byokStep()` (line 384) when `autoApproveTools=false`
- `shell_exec` allowlist: `gradle`, `gradlew`, `git`, `ls`, `find`, `grep`, `cat`, `head`, `tail`, `wc`, `pwd`, `tree`, `du`, `stat`, `file`, `echo`, `uname`, `date`, `which` (line 39)
- Blocked tokens: `-exec`, `-execdir`, `-delete`, `-ok`, `-okdir` (line 44)
- `WorkspaceFs.resolve()` (line 45) rejects absolute paths, `..` traversal, symlinks outside root
- API key stored in `SharedPreferences` (`SettingsStore.kt:17`) — app-private, not accessible to other apps

### Shell/execution
- `ProcessRunner` (`ProcessRunner.kt:16`) — thin `ProcessBuilder` wrapper
- Captures stdout/stderr with byte cap (64 KB default)
- Kills process on timeout (default 120s, max 600s)
- Returns `Result` with exitCode, stdout, stderr, timedOut, durationMs, launchError
- No shell, no pipes, no redirection — single command only

### Workspace/files
- `WorkspaceFs` (`WorkspaceFs.kt:14`) — scoped to `File(filesDir, "workspace/project_id")`
- Atomic writes: temp file + rename (`writeText`, line 109)
- `readText` limit: 512 KB (`MAX_READ_BYTES`)
- `search` limit: 512 KB per file (`MAX_SEARCH_FILE_BYTES`)
- Room index (`WorkspaceFilesDao`) — display only; filesystem is source of truth

### Persistence
- `HarnessDatabase` (`HarnessDatabase.kt:18`) — Room database `android_harness.db`
- Entities: `ProjectEntity`, `SessionEntity`, `MessageEntity`, `ToolCallEntity`, `WorkspaceFileEntity`
- DAOs: `ProjectsDao`, `SessionsDao`, `MessagesDao`, `ToolCallsDao`, `WorkspaceFilesDao`
- `SettingsStore` — `SharedPreferences` (`harness_settings`) for provider config, API keys, git path, model settings

### Background execution
- Kotlin coroutines with `viewModelScope` (ViewModel lifecycle)
- `Dispatchers.IO` for file, shell, git, native operations
- `Dispatchers.Main` for UI updates via `MutableStateFlow` / `StateFlow`
- `agentExecutionJob` (line 115) tracks running agent loop; cancellable via `stopAgent()`

## MCP
- **Present:** NO
- **Implementation:** N/A — no MCP client or server code found
- **Integration path:** N/A
- **Security/approval relationship:** N/A

## Existing Tests
- **Locations:** `app/src/test/java/com/example/`
  - `ExampleUnitTest.kt` — trivial addition test
  - `ExampleRobolectricTest.kt` — Robolectric tests for ToolCallParser, PatchEngine, WorkspaceFs path safety
  - `DiffPatchTest.kt` — JUnit tests for PatchEngine diff/apply, WorkspaceFs path safety
- **Relevant coverage:** ToolCallParser (XML, ReAct, JSON block formats), PatchEngine (diff, apply, fuzz, failure), WorkspaceFs (path traversal rejection)
- **Gaps observed:** No tests for agent loop (`LocalToolCallingEngine`), tool execution (`HarnessToolRegistry`), approval gate, shell runner (`ProcessRunner`), git tools, model integration (`HttpGenerator`, `OnDeviceGenerator`), Room persistence, ViewModel orchestration

## Desktop Integration Point
**Smallest plausible future integration point:** `TextGenerator` interface (`app/src/main/java/com/example/domain/agent/TextGenerator.kt:17`) + `LocalToolCallingEngine` as the agent loop driver.

**Reason:** The agent loop (`HarnessViewModel.runAgentLoop`) only depends on a `TextGenerator` to produce tool calls or final answers. The tool registry, approval gate, shell executor, workspace filesystem, and persistence are all behind the `HarnessToolRegistry` and `WorkspaceFs` interfaces used by `LocalToolCallingEngine`. A desktop companion could:
1. Implement `TextGenerator` to relay model requests over LAN (Android → desktop)
2. Or expose a desktop-hosted `TextGenerator` that Android calls via a new transport
3. This requires no changes to tool registry, approval, execution, workspace, or persistence layers.

## Blockers / Risks
- **R-001:** Upstream source has compilation errors blocking build and tests (detailed in Baseline Build)
- **R-002:** No git repository initialized — cannot verify commit history, upstream relationship, or working tree state
- **R-003:** Debug keystore missing (created locally for build attempt)
- **R-004:** llama.cpp API drift — `harness_llama.cpp` uses removed `use_mmap`/`use_mlock` fields (llama.cpp v0.9.0)

## Files Changed
- `docs/fork/NOTES.md` — created with Phase 0 findings and handoff
- `local.properties` — created for Android SDK path (build requirement)
- `debug.keystore` — created for debug signing config (build requirement)

## Verification
| Command | Result | Exit Status | Notes |
|---------|--------|-------------|-------|
| `java -version` | PASS | 0 | openjdk 25.0.4 |
| `gradle wrapper --gradle-version 9.3.1` | PASS | 0 | Generated gradlew |
| `./gradlew :app:assembleDebug --no-daemon` | FAIL | 1 | Upstream compilation errors (R-001) |
| `./gradlew :app:testDebugUnitTest --no-daemon` | FAIL | 1 | Same compilation errors block test compilation |

## Next Step
Per the master plan, Phase 0 exit criteria require: repository baseline recorded, build/test results recorded honestly, real architecture map with source paths/symbols, feature inventory started, `NOTES.md` with handoff, **no application behavior changed**, and **user review before Phase 1**.

**Current state:** All inspection complete. Build/test fail due to upstream compilation errors (R-001). User must decide:
1. Proceed to Phase 1 (spike) with known-broken baseline, or
2. Fix upstream compilation errors first (requires modifying application code — outside Phase 0 scope), or
3. Pin a known-good upstream commit if available.

**Recommendation:** Present this report to user for decision. Do not start Phase 1 without explicit approval.