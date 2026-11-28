import type { DecisionRecord, PlanState, WorkItemDraft } from '../types/plan';
import { PLAN_METADATA } from '../data/masterPlanData';

export function buildNotesMarkdown(state: PlanState): string {
  const { baseline, handoff } = state;
  const activePhase =
    state.phases.find((p) => p.status !== 'ACCEPTED' && p.status !== 'DEFERRED') ??
    state.phases[0];
  const pendingDecisions = state.decisions
    .filter((d) => d.status === 'PENDING')
    .map((d) => d.id)
    .join(', ');
  const criticalHighRisks = state.risks
    .filter((r) => r.status === 'Open' && (r.level === 'Critical' || r.level === 'High'))
    .slice(0, 5)
    .map((r) => `${r.id} (${r.level}): ${r.risk}`)
    .join('\n- ');

  return `# AndroidHarness Fork — Session Notes

> Keep under ~150 lines. Never store secrets, tokens, keystores, or private workspace data here.

## Repository & Environment
- **Upstream:** ${PLAN_METADATA.upstreamUrl} (${PLAN_METADATA.upstreamBranch})
- **Fork repository:** ${baseline.forkRepoUrl || 'TBD'}
- **Branch:** ${baseline.branch || 'TBD'}
- **Upstream commit SHA:** ${baseline.upstreamCommitSha || 'TBD'}
- **Fork commit SHA:** ${baseline.forkCommitSha || 'TBD'}
- **Toolchain:** JDK ${baseline.jdkVersion || 'TBD'} | Gradle ${baseline.gradleVersion || 'TBD'} | Android SDK ${baseline.androidSdkVersion || 'TBD'}

## Baseline Verification
- \`./gradlew :app:assembleDebug\`: **${baseline.assembleDebugStatus}**
- \`./gradlew :app:testDebugUnitTest\`: **${baseline.unitTestStatus}**
- **Baseline notes:** ${baseline.baselineSummary || 'Not yet executed in local fork checkout.'}

## Architecture Map (Verified Paths & Symbols)
${handoff.architectureMap || '- TBD during Phase 0'}

## Current Focus & Open Items
- **Current phase:** Phase ${activePhase.number} — ${activePhase.name} (${activePhase.status})
- **Pending architecture decisions:** ${pendingDecisions || 'None'}
- **Top open risks:**
- ${criticalHighRisks || 'None'}

\`\`\`text
HANDOFF
Date: ${handoff.date}
Phase / work item: ${handoff.phaseWorkItem}
Branch / commit: ${handoff.branchCommit}
Done: ${handoff.done}
Verification: ${handoff.verification}
Diff review: ${handoff.diffReview}
Status board: ${handoff.statusBoardNote}
User decisions needed: ${handoff.userDecisionsNeeded}
Risks/blockers: ${handoff.risksBlockers}
Next: ${handoff.nextItem}
\`\`\`
`;
}

export function buildAgentsMarkdown(): string {
  return `# AGENTS.md — AndroidHarness Fork

Controlling specification: \`FORK_MASTER_PLAN.md\` (v3.0).

## Before doing any work
1. Read **Sections 0–3**, the **Status Board**, relevant **Decision / Feature / Risk Register** entries, and the **current phase only** in \`FORK_MASTER_PLAN.md\`.
2. Read the latest \`HANDOFF\` block in \`docs/fork/NOTES.md\` if it exists.
3. Do not read the entire master plan by default unless the current phase requires a specific section.

## Non-negotiable operating rules
- **Undecided features = \`UNDECIDED / PRESERVE\`.** Never remove, disable, or materially alter upstream functionality without explicit recorded user approval.
- **Ask before major decisions** using a single Section 0.3 Decision Card and wait for the user's answer.
- **One bounded work item per session.** Inspect real paths/symbols before editing, verify honestly (\`PASS\` / \`FAIL\` / \`BLOCKED\` / \`NOT VERIFIED\` / \`NOT APPLICABLE\`), review the full diff, update \`docs/fork/NOTES.md\`, and stop.
- **Never commit secrets** or push/publish without explicit authorization.
`;
}

export function buildDecisionCard(
  decision: DecisionRecord,
  whyNow: string,
  currentState: string,
  recommendation: string,
  impact: string
): string {
  const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const formattedOptions = decision.optionsToEvaluate
    .map(
      (opt, idx) =>
        `  ${optionLetters[idx] ?? idx + 1}. ${opt}\n     Benefits: <state evidence-backed benefits>\n     Costs/risks: <state concrete costs and risks>`
    )
    .join('\n');

  return `DECISION: ${decision.id} — ${decision.topic}
WHY NOW: ${whyNow || 'Required before implementing dependent work in the current phase.'}
CURRENT STATE: ${currentState || 'PENDING — no user choice recorded yet.'}
OPTIONS:
${formattedOptions}
  ${optionLetters[decision.optionsToEvaluate.length] ?? 'Z'}. Defer / preserve current behavior
     Benefits: Avoids premature commitment while preserving existing behavior
     Costs/risks: Blocks dependent implementation until resolved
RECOMMENDATION: ${recommendation || '<Select one option and state evidence-based rationale; recommendation is not approval>'}
IMPACT: ${impact || 'Features, users, data, permissions, dependencies, migration, security'}
QUESTION: Which option do you choose for ${decision.id} (${decision.topic})?`;
}

export function buildWorkItemText(wi: WorkItemDraft): string {
  return `WORK ITEM: ${wi.id} — ${wi.title}
Phase: ${wi.phase}
Requirement(s): ${wi.requirements}
Feature(s): ${wi.features}
Decision(s): ${wi.decisions}

Problem / user value: ${wi.problemValue}
Current behavior (source evidence): ${wi.currentBehavior}
Desired behavior: ${wi.desiredBehavior}
In scope: ${wi.inScope}
Out of scope: ${wi.outOfScope}
Files/symbols to inspect: ${wi.filesToInspect}
Expected files to change: ${wi.expectedFilesToChange}
Dependencies: ${wi.dependencies}
Permissions / data / security impact: ${wi.securityImpact}
Approval required? Why? ${wi.approvalRequired}
Acceptance criteria: ${wi.acceptanceCriteria}
Verification commands/tests: ${wi.verificationCommands}
Rollback/recovery: ${wi.rollback}

Result:
Changed files:
Verification: NOT VERIFIED
Diff review:
Documentation updated:
Next work item:`;
}

export function buildMasterPlanSnapshotMarkdown(state: PlanState): string {
  const statusRows = state.phases
    .map(
      (p) =>
        `| ${p.number} | ${p.name} | ${p.status} | ${p.exitEvidenceSummary} |`
    )
    .join('\n');

  const decisionRows = state.decisions
    .map(
      (d) =>
        `| ${d.id} | ${d.topic} | ${d.optionsToEvaluate.join('; ')} | ${d.userChoice}${d.decidedDate ? ` (${d.decidedDate})` : ''} | ${d.status} |`
    )
    .join('\n');

  const featureRows = state.features
    .map(
      (f) =>
        `| ${f.id} | ${f.name} | ${f.behaviorAndPaths.replace(/\n/g, ' ')} | ${f.dependenciesAndPermissions.replace(/\n/g, ' ')} | ${f.decision} | ${f.scopeNotes.replace(/\n/g, ' ')} |`
    )
    .join('\n');

  const riskRows = state.risks
    .map(
      (r) =>
        `| ${r.id} | ${r.risk} | ${r.level} | ${r.mitigation}${r.evidence ? ` — Evidence: ${r.evidence}` : ''} | ${r.status} |`
    )
    .join('\n');

  return `# AndroidHarness Fork — Master Implementation Plan Snapshot (v${PLAN_METADATA.version})

> Generated from interactive Fork Workbench on ${new Date().toISOString().slice(0, 10)}.
> Keep controlling specification at repository root as \`FORK_MASTER_PLAN.md\`.

| Field | Value |
|---|---|
| Version | ${PLAN_METADATA.version} |
| Upstream | ${PLAN_METADATA.upstreamUrl} (\`${PLAN_METADATA.upstreamBranch}\`) |
| Fork repository | ${state.baseline.forkRepoUrl || 'TBD; supplied by user'} |
| Branch / Commit | \`${state.baseline.branch || 'TBD'}\` / \`${state.baseline.forkCommitSha || 'TBD'}\` |
| Baseline Build | assembleDebug: ${state.baseline.assembleDebugStatus} / testDebugUnitTest: ${state.baseline.unitTestStatus} |

## Status Board (Section 3.3)

| Phase | Name | Status | Exit evidence |
|---|---|---|---|
${statusRows}

## Decision Register (Section 8)

| ID | Topic | Options to evaluate | User choice | Status |
|---|---|---|---|---|
${decisionRows}

## Feature Decision Register (Section 9)

| Feature ID | Feature / subsystem | Current behavior and source paths | Dependencies / data / permissions | User decision | Scope / notes |
|---|---|---|---|---|---|
${featureRows}

## Risk Register (Section 10)

| ID | Risk | Level | Evidence / mitigation required | Status |
|---|---|---|---|---|
${riskRows}
`;
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
