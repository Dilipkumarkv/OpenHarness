# AndroidHarness Fork Governance Workbench

Interactive web workbench and structured handoff repository for [`FORK_MASTER_PLAN.md`](./FORK_MASTER_PLAN.md) (v3.0), governing the customized fork of [`Sanuu7/AndroidHarness`](https://github.com/Sanuu7/AndroidHarness) and its optional FOSS desktop companion.

## What Is Included

- **`FORK_MASTER_PLAN.md`** — Controlling v3.0 implementation specification at repository root.
- **`AGENTS.md`** — Concise coding-agent entry point pointing to the master plan and latest handoff.
- **`docs/fork/`** — Ready-to-use handoff and governance artifacts:
  - [`docs/fork/NOTES.md`](./docs/fork/NOTES.md) — Current repository state, environment facts, and mandatory Section 3.2 `HANDOFF` block.
  - [`docs/fork/GITHUB_HANDOFF.md`](./docs/fork/GITHUB_HANDOFF.md) — Pre-commit secret check, GitHub commit/push commands, and next-agent transfer guide.
  - [`docs/fork/reports/baseline.md`](./docs/fork/reports/baseline.md) — Honest Phase 0 readiness and baseline verification report.
  - [`docs/fork/product/feature-inventory.md`](./docs/fork/product/feature-inventory.md) — Initial Section 9 Feature Decision Register (`UNDECIDED / PRESERVE` default).
  - [`docs/fork/implementation/work-items.md`](./docs/fork/implementation/work-items.md) — Active `WI-001` Phase 0 work-item specification.
  - [`docs/fork/quality/verification-log.md`](./docs/fork/quality/verification-log.md) — Exact Section 6.4 verification evidence log.
- **`src/`** — React + TypeScript + Tailwind CSS governance workbench for managing Phases 0–6, Decision Register (`D-0001`–`D-0009`), Feature Register (`FEAT-###`), Risk Register (`R-001`–`R-014`), Section 12 prompts, and live `NOTES.md` / Markdown exports.

## Local Development (Workbench)

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run lint
npm run build
```

## Running Phase 0 on Your Local AndroidHarness Fork

This repository contains the **web governance workbench and handoff documentation**, not the Android/Gradle source tree of `Sanuu7/AndroidHarness`.

1. Copy `FORK_MASTER_PLAN.md`, `AGENTS.md`, and `docs/fork/` into the root of your local `Sanuu7/AndroidHarness` fork checkout (or track this workbench separately).
2. Open your AI coding agent inside the local Android fork checkout and run **Prompt 12.1** from `FORK_MASTER_PLAN.md` (or copy it from the workbench's **Prompts & Handoff** view).
3. Review the Phase 0 baseline evidence before approving Phase 1.

See [`docs/fork/GITHUB_HANDOFF.md`](./docs/fork/GITHUB_HANDOFF.md) for exact GitHub commit and push steps.
