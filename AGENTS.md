# AGENTS.md — AndroidHarness Fork

Controlling specification: [`FORK_MASTER_PLAN.md`](./FORK_MASTER_PLAN.md) (v3.0).

## Required Reading Before Any Work
1. Read **Sections 0–3**, the **Status Board**, relevant **Decision / Feature / Risk Register** entries, and the **current active phase only** in `FORK_MASTER_PLAN.md`.
2. Read the latest `HANDOFF` block in [`docs/fork/NOTES.md`](./docs/fork/NOTES.md).
3. Do not read the entire master plan by default unless the current phase requires a specific section.

## Non-Negotiable Rules
- **Undecided upstream features default to `UNDECIDED / PRESERVE`.** Never remove, disable, or materially alter upstream functionality without explicit recorded user approval.
- **Ask before major decisions** using a single Section 0.3 Decision Card and wait for the user's answer. A recommendation is not approval.
- **One bounded work item per session.** Inspect actual source paths and symbols before editing. Verify honestly (`PASS`, `FAIL`, `BLOCKED`, `NOT VERIFIED`, or `NOT APPLICABLE`).
- **Protect secrets and user work.** Never print or commit API keys, pairing secrets, `local.properties`, keystores, or private workspace data.
- **Do not push, publish, or release without explicit user approval.**
- **Finish every session** by reviewing the full diff, updating `docs/fork/NOTES.md` with the mandatory `HANDOFF` block, and stopping to return control to the user.
