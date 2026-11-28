# Work Items

> Formatted per `FORK_MASTER_PLAN.md` Section 11. One bounded work item per implementation loop.

---

```text
WORK ITEM: WI-001 — Phase 0 checkout reconnaissance and baseline report
Phase: Phase 0
Requirement(s): none
Feature(s): FEAT-001 (progressive upstream feature discovery)
Decision(s): none

Problem / user value: Establish verified git state, toolchain versions, baseline build/test evidence, and real Android architecture paths before making any edits to the AndroidHarness fork.
Current behavior (source evidence): NOT YET INSPECTED in local AndroidHarness checkout.
Desired behavior: Complete docs/fork/NOTES.md, docs/fork/reports/baseline.md, and docs/fork/product/feature-inventory.md grounded in verified source paths with zero application behavior changes.
In scope: Read-only git/remote inspection, toolchain version check, baseline ./gradlew :app:assembleDebug and :app:testDebugUnitTest execution, architecture path mapping, and documentation updates.
Out of scope: Any Android code changes, upstream patches, dependency updates, feature removals, identity renames, or desktop companion coding.
Files/symbols to inspect: README.md, LICENSE, SECURITY.md, AGENTS.md/CLAUDE.md (if present), settings.gradle*, app/build.gradle*, app/src/main/**
Expected files to change: docs/fork/NOTES.md, docs/fork/reports/baseline.md, docs/fork/product/feature-inventory.md, FORK_MASTER_PLAN.md (Status Board only)
Dependencies: Local AndroidHarness fork checkout with JDK and Android SDK available.
Permissions / data / security impact: Read-only reconnaissance; never print or commit secrets, local.properties, tokens, or keystores.
Approval required? Why? No for Phase 0 inspection; YES before pinning/fixing a broken upstream baseline or proceeding to Phase 1.
Acceptance criteria: All 7 Phase 0 exit criteria in FORK_MASTER_PLAN.md verified honestly and reviewed by the user.
Verification commands/tests: ./gradlew :app:assembleDebug && ./gradlew :app:testDebugUnitTest
Rollback/recovery: Remove added docs/fork/* files if abandoned; zero upstream source files modified.

Result: PENDING (ready for execution in local AndroidHarness fork checkout)
Changed files: None yet in upstream Android tree; handoff scaffold prepared in web workbench repo.
Verification: BLOCKED (awaiting local AndroidHarness fork checkout)
Diff review: NOT APPLICABLE
Documentation updated: docs/fork/NOTES.md, docs/fork/reports/baseline.md, docs/fork/product/feature-inventory.md, docs/fork/quality/verification-log.md, docs/fork/GITHUB_HANDOFF.md
Next work item: Run Prompt 12.1 inside the local Sanuu7/AndroidHarness fork checkout and report Phase 0 evidence.
```
