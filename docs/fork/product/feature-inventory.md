# Feature Inventory & Feature Decision Register

> Grounded in `FORK_MASTER_PLAN.md` Sections 0.5, 0.6, and 9.
>
> **Mandatory v3.0 default:** Every discovered upstream feature starts as `UNDECIDED / PRESERVE`. No AI agent may remove, disable, replace, or materially alter an upstream feature without completing the Section 0.6 10-point impact checklist and obtaining an explicit recorded user decision.

## Allowed Decision States
- `UNDECIDED / PRESERVE` — discovered, no user decision; preserve current behavior.
- `KEEP` — retain existing behavior; fixes allowed within approved scope.
- `MODIFY` — change behavior/implementation per approved requirement.
- `REPLACE` — substitute implementation; document migration and compatibility.
- `REMOVE` — delete only after impact, dependency, data, and rollback analysis and explicit user approval.
- `DISABLE` — retain code/data while enforcing disabled state at backend/dispatch level.
- `DEFER` — do not act now; record trigger for revisiting.

## Discovered Feature Register

| Feature ID | Feature / subsystem | Verified behavior & source paths / symbols | Dependencies / data / permissions | User decision | Scope / notes |
|---|---|---|---|---|---|
| FEAT-001 | To be populated during Phase 0 | `NOT YET INSPECTED` — inspect actual checked-out AndroidHarness source tree in Phase 0 | `NOT YET INSPECTED` | `UNDECIDED / PRESERVE` | No decision yet; preserve all upstream capabilities by default |

## Discovery Targets for Phase 0
When executing Prompt 12.1 in the local `Sanuu7/AndroidHarness` checkout, add one row per verified subsystem discovered in source code (never guess from README alone):
- UI / Composer & Navigation
- Agent Loop & Model Provider Integrations
- Tool Registry & Dispatch Pipeline
- Approval / Destructive-Action Guardrails
- Execution Backends (App UID, Shizuku, Wireless ADB, Root, or other modes if present)
- Workspace Boundaries, File Edit/Diff/History & Git Integration
- MCP Client & Extension Points
- Browser / Plugin Integrations (if present)
- Persistence, Credentials, Memory, Backups & Background Task Lifecycle
