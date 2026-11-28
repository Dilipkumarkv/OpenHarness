# AndroidHarness Fork — Session Notes

> Keep under ~150 lines. Never store secrets, tokens, keystores, `local.properties`, or private workspace data here.

## Repository & Environment
- **Upstream target:** `https://github.com/Sanuu7/AndroidHarness` (`main`; not checked out in this web workspace)
- **Current workspace type:** Web Governance Workbench (React 19 + TypeScript + Vite 8 + Tailwind CSS v4)
- **Git state in this workspace:** Not yet initialized (`.git` absent; no remotes configured)
- **Verified host toolchain:** Node `v22.23.5` · npm `10.9.9` · git `2.34.1`
- **Android toolchain (JDK / Gradle / Android SDK / NDK / CMake):** `NOT VERIFIED` (not present in this web sandbox; inspect in local AndroidHarness fork checkout)

## Verification Summary
- `npm run lint` (`tsc --noEmit`): **PASS**
- `npm run build` (`vite build`): **PASS**
- `./gradlew :app:assembleDebug`: **BLOCKED** (no AndroidHarness Gradle checkout in this workspace)
- `./gradlew :app:testDebugUnitTest`: **BLOCKED** (no AndroidHarness Gradle checkout in this workspace)

## Workspace Source Map (Verified Paths)
- Controlling spec & agent entry: `FORK_MASTER_PLAN.md`, `AGENTS.md`, `README.md`
- Governance & handoff docs: `docs/fork/NOTES.md`, `docs/fork/GITHUB_HANDOFF.md`, `docs/fork/reports/baseline.md`, `docs/fork/product/feature-inventory.md`, `docs/fork/implementation/work-items.md`, `docs/fork/quality/verification-log.md`
- Workbench shell & persistence: `src/App.tsx`, `src/types/plan.ts`, `src/data/masterPlanData.ts`, `src/utils/exportMarkdown.ts`
- Workbench views: `src/components/OverviewView.tsx`, `src/components/PhasesView.tsx`, `src/components/DecisionsView.tsx`, `src/components/FeaturesView.tsx`, `src/components/RisksView.tsx`, `src/components/PromptsHandoffView.tsx`
- AndroidHarness app request path (UI/composer -> ViewModel -> agent loop -> provider -> tool registry -> approvals -> execution backend -> MCP client -> persistence): `NOT YET INSPECTED` — populate during Phase 0 in local Android fork checkout.

## Current Phase, Open Decisions & Blocking Risks
- **Current phase:** Phase 0 — Checkout, baseline, reconnaissance (`NOT STARTED` for upstream Android repo; web workbench & handoff docs prepared)
- **Open user decisions:** `D-0001` through `D-0009` all `PENDING` (resolve during Phase 2, not now)
- **Preserved features:** `FEAT-001` placeholder (`UNDECIDED / PRESERVE` default enforced)
- **Blocking risk for Phase 0:** `R-004` (upstream Android baseline not yet built or tested in a local Android/Gradle checkout)

```text
HANDOFF
Date: 2026-11-28
Phase / work item: Pre-Phase 0 / GitHub commit & handoff preparation (WI-001 ready)
Branch / commit: Uninitialized git repository (ready for git init, initial commit, and GitHub push)
Done:
- Placed controlling FORK_MASTER_PLAN.md (v3.0) and concise AGENTS.md at repository root
- Built verified AndroidHarness Fork Governance Workbench (src/App.tsx, src/components/*, src/data/masterPlanData.ts, src/utils/exportMarkdown.ts)
- Prepared GitHub & agent handoff docs (README.md, .gitignore, docs/fork/NOTES.md, docs/fork/GITHUB_HANDOFF.md, docs/fork/reports/baseline.md, docs/fork/product/feature-inventory.md, docs/fork/implementation/work-items.md, docs/fork/quality/verification-log.md)
Verification: npm run lint (tsc --noEmit) -> PASS; npm run build (vite build) -> PASS; ./gradlew :app:assembleDebug & :app:testDebugUnitTest -> BLOCKED (awaiting local AndroidHarness fork checkout)
Diff review: PASS — no secrets, tokens, keystores, or unapproved upstream changes present; .gitignore hardened per Section 7.4
Status board: All phases remain NOT STARTED pending actual Phase 0 reconnaissance in local AndroidHarness checkout
User decisions needed: Confirm target GitHub repository URL before pushing; confirm local fork checkout path to execute Phase 0 (Prompt 12.1)
Risks/blockers: R-004 remains Open until AndroidHarness upstream checkout builds cleanly locally
Next: Commit and push this repository to GitHub (see docs/fork/GITHUB_HANDOFF.md), then execute Prompt 12.1 inside the local Sanuu7/AndroidHarness fork checkout to complete Phase 0
```
