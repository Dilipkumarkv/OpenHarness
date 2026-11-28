import React, { useState } from 'react';
import { Copy, Check, ArrowRight, Download } from 'lucide-react';
import type {
  BaselineEvidence,
  PhaseRecord,
  PhaseStatus,
  PlanState,
  VerificationStatus,
} from '../types/plan';
import {
  AGENT_PROMPTS,
  CONFLICT_HIERARCHY,
  INITIAL_NON_GOALS,
  NON_NEGOTIABLE_RULES,
  PLAN_METADATA,
  PRODUCT_INVARIANTS,
} from '../data/masterPlanData';
import { buildAgentsMarkdown, downloadTextFile } from '../utils/exportMarkdown';

interface OverviewViewProps {
  state: PlanState;
  onUpdatePhaseStatus: (phaseNumber: number, status: PhaseStatus) => void;
  onUpdateBaseline: (patch: Partial<BaselineEvidence>) => void;
  onSelectPhase: (phaseNumber: number) => void;
  onNotify: (message: string) => void;
}

const PHASE_STATUS_OPTIONS: PhaseStatus[] = [
  'NOT STARTED',
  'IN PROGRESS',
  'BLOCKED',
  'NEEDS USER DECISION',
  'VERIFICATION',
  'ACCEPTED',
  'DEFERRED',
];

const VERIFICATION_OPTIONS: VerificationStatus[] = [
  'NOT VERIFIED',
  'PASS',
  'FAIL',
  'BLOCKED',
  'NOT APPLICABLE',
];

function statusTextColor(status: PhaseStatus): string {
  switch (status) {
    case 'ACCEPTED':
      return 'text-emerald-700';
    case 'IN PROGRESS':
    case 'VERIFICATION':
    case 'NEEDS USER DECISION':
      return 'text-amber-700';
    case 'BLOCKED':
      return 'text-red-700';
    default:
      return 'text-slate-600';
  }
}

export function OverviewView({
  state,
  onUpdatePhaseStatus,
  onUpdateBaseline,
  onSelectPhase,
  onNotify,
}: OverviewViewProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [governanceTab, setGovernanceTab] = useState<'rules' | 'invariants' | 'conflict'>('rules');

  const prompt121 = AGENT_PROMPTS[0];
  const acceptedPhases = state.phases.filter((p) => p.status === 'ACCEPTED').length;
  const decidedCount = state.decisions.filter((d) => d.status === 'DECIDED').length;
  const preservedFeatures = state.features.filter(
    (f) => f.decision === 'UNDECIDED / PRESERVE'
  ).length;
  const criticalOpenRisks = state.risks.filter(
    (r) => r.status === 'Open' && (r.level === 'Critical' || r.level === 'High')
  ).length;

  const handleCopyPrompt121 = async () => {
    try {
      await navigator.clipboard.writeText(prompt121.body);
      setCopiedPrompt(true);
      onNotify('Copied Section 12.1 Phase 0 prompt to clipboard.');
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      onNotify('Clipboard unavailable — open Prompts & Handoff to copy manually.');
    }
  };

  const handleDownloadOriginalMasterPlan = async () => {
    try {
      const res = await fetch('/assets/aistudio/FORK_MASTER_PLAN_v3_fceef8d1.md');
      if (!res.ok) throw new Error('Failed to load master plan asset');
      const text = await res.text();
      downloadTextFile('FORK_MASTER_PLAN.md', text);
      onNotify('Downloaded full FORK_MASTER_PLAN.md (v3.0).');
    } catch {
      onNotify('Unable to fetch source attachment — use Export Snapshot in the top bar.');
    }
  };

  const handleDownloadAgents = () => {
    downloadTextFile('AGENTS.md', buildAgentsMarkdown());
    onNotify('Downloaded concise AGENTS.md starter file.');
  };

  return (
    <div className="space-y-8">
      {/* Operational Summary & Quickstart */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-medium text-slate-500">
              Master Implementation Plan v{PLAN_METADATA.version}
              <span aria-hidden="true" className="mx-2">·</span>
              Upstream: Sanuu7/AndroidHarness ({PLAN_METADATA.upstreamBranch})
              <span aria-hidden="true" className="mx-2">·</span>
              Default: Undecided features preserved
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
              AndroidHarness Fork Governance Workbench
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {PLAN_METADATA.productGoal} Because this browser workspace does not contain a local Android/Gradle checkout of{' '}
              <code className="font-mono text-xs text-slate-800">Sanuu7/AndroidHarness</code>, execute Phase 0 in your local fork checkout using Prompt 12.1 and record your verified baseline evidence below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleCopyPrompt121}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedPrompt ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedPrompt ? 'Copied Prompt 12.1' : 'Copy Prompt 12.1'}
            </button>
            <button
              type="button"
              onClick={handleDownloadOriginalMasterPlan}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download v3.0 Plan
            </button>
            <button
              type="button"
              onClick={handleDownloadAgents}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download AGENTS.md
            </button>
          </div>
        </div>

        {/* 4-column summary strip separated by hairline divider */}
        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500">Phases accepted</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {acceptedPhases} / {state.phases.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Phase 0 must precede Phase 1</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Architecture decisions</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {decidedCount} / {state.decisions.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">D-0001 through D-0009</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Features preserved</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {preservedFeatures} / {state.features.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">UNDECIDED / PRESERVE default</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Open high &amp; critical risks</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {criticalOpenRisks} / {state.risks.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Tracked in Section 10 register</p>
          </div>
        </div>
      </section>

      {/* Immediate Setup Sequence (Section 13) */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Immediate Setup Sequence
          </h2>
          <span className="text-xs text-slate-500">
            Section 13 · Follow in order in your local fork checkout
          </span>
        </div>

        <ol className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <li className="space-y-1">
            <p className="text-xs font-mono font-medium text-slate-500 tabular-nums">01</p>
            <p className="text-sm font-semibold text-slate-900">Place at fork root</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Save the controlling file in your fork root directory as{' '}
              <code className="font-mono text-slate-800">FORK_MASTER_PLAN.md</code>. Keep older v1/v2 copies outside the root.
            </p>
          </li>
          <li className="space-y-1">
            <p className="text-xs font-mono font-medium text-slate-500 tabular-nums">02</p>
            <p className="text-sm font-semibold text-slate-900">Run Prompt 12.1</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Give your local coding agent Prompt 12.1 so it reads Sections 0–3 and Phase 0 only and performs read-only reconnaissance.
            </p>
          </li>
          <li className="space-y-1">
            <p className="text-xs font-mono font-medium text-slate-500 tabular-nums">03</p>
            <p className="text-sm font-semibold text-slate-900">Verify baseline honestly</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Review commit SHA, Gradle debug build, unit test output, architecture map, and initial feature inventory.
            </p>
          </li>
          <li className="space-y-1">
            <p className="text-xs font-mono font-medium text-slate-500 tabular-nums">04</p>
            <p className="text-sm font-semibold text-slate-900">Approve before Phase 1</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mark Phase 0 accepted only after reviewing exit evidence, then specify which desktop OS is available for the Phase 1 spike.
            </p>
          </li>
        </ol>
      </section>

      {/* Status Board (Section 3.3) */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Status Board
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Section 3.3 · A phase becomes ACCEPTED only when exit evidence exists and you accept the phase report.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            7 phases · 0–6
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 w-20">Phase</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4 w-52">Status</th>
                <th className="py-3 px-4 w-28 text-right">Criteria</th>
                <th className="py-3 px-4">Exit evidence</th>
                <th className="py-3 px-4 w-24 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {state.phases.map((phase: PhaseRecord) => {
                const completedCount = phase.exitCriteria.filter((c) => c.done).length;
                return (
                  <tr key={phase.number} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                      Phase {phase.number}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {phase.name}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Status for Phase ${phase.number}`}
                        value={phase.status}
                        onChange={(e) =>
                          onUpdatePhaseStatus(phase.number, e.target.value as PhaseStatus)
                        }
                        className={`w-full text-xs font-mono font-medium bg-transparent border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600 cursor-pointer ${statusTextColor(phase.status)}`}
                      >
                        {PHASE_STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="text-slate-900">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {completedCount} / {phase.exitCriteria.length}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-md">
                      {phase.exitEvidenceSummary}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectPhase(phase.number)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
                      >
                        Open
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Phase 0 Local Checkout Evidence Recorder */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="pb-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Phase 0 Checkout &amp; Baseline Record
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Record exact values returned by your coding agent after running Prompt 12.1. These automatically populate your exported <code className="font-mono">NOTES.md</code>.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">Fork repository URL</span>
            <input
              type="text"
              value={state.baseline.forkRepoUrl}
              onChange={(e) => onUpdateBaseline({ forkRepoUrl: e.target.value })}
              placeholder="https://github.com/your-user/AndroidHarness"
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">Active branch</span>
            <input
              type="text"
              value={state.baseline.branch}
              onChange={(e) => onUpdateBaseline({ branch: e.target.value })}
              placeholder="main"
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">Upstream commit SHA</span>
            <input
              type="text"
              value={state.baseline.upstreamCommitSha}
              onChange={(e) => onUpdateBaseline({ upstreamCommitSha: e.target.value })}
              placeholder="e.g. a1b2c3d"
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">JDK / Gradle / Android SDK</span>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                aria-label="JDK version"
                value={state.baseline.jdkVersion}
                onChange={(e) => onUpdateBaseline({ jdkVersion: e.target.value })}
                placeholder="JDK"
                className="w-full px-2.5 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
              <input
                type="text"
                aria-label="Gradle version"
                value={state.baseline.gradleVersion}
                onChange={(e) => onUpdateBaseline({ gradleVersion: e.target.value })}
                placeholder="Gradle"
                className="w-full px-2.5 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
              <input
                type="text"
                aria-label="Android SDK version"
                value={state.baseline.androidSdkVersion}
                onChange={(e) => onUpdateBaseline({ androidSdkVersion: e.target.value })}
                placeholder="SDK"
                className="w-full px-2.5 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </div>
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">
              <code className="font-mono">:app:assembleDebug</code>
            </span>
            <select
              value={state.baseline.assembleDebugStatus}
              onChange={(e) =>
                onUpdateBaseline({ assembleDebugStatus: e.target.value as VerificationStatus })
              }
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
            >
              {VERIFICATION_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">
              <code className="font-mono">:app:testDebugUnitTest</code>
            </span>
            <select
              value={state.baseline.unitTestStatus}
              onChange={(e) =>
                onUpdateBaseline({ unitTestStatus: e.target.value as VerificationStatus })
              }
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
            >
              {VERIFICATION_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block mt-4">
          <span className="block text-xs font-medium text-slate-700 mb-1">
            Baseline findings, first error (if any), or toolchain constraints
          </span>
          <textarea
            rows={2}
            value={state.baseline.baselineSummary}
            onChange={(e) => onUpdateBaseline({ baselineSummary: e.target.value })}
            placeholder="Record exact command summary or environment blockers without secrets..."
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
          />
        </label>
      </section>

      {/* Governance Constitution Tabs */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Controlling Governance Constitution
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sections 0 &amp; 1 · Mandatory boundaries enforced across every agent session
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-md self-start">
            <button
              type="button"
              onClick={() => setGovernanceTab('rules')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                governanceTab === 'rules'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              18 Rules
            </button>
            <button
              type="button"
              onClick={() => setGovernanceTab('invariants')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                governanceTab === 'invariants'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Invariants &amp; Non-Goals
            </button>
            <button
              type="button"
              onClick={() => setGovernanceTab('conflict')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                governanceTab === 'conflict'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Conflict Order
            </button>
          </div>
        </div>

        {governanceTab === 'rules' && (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
            {NON_NEGOTIABLE_RULES.map((rule) => (
              <div key={rule.number} className="space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  <span className="font-mono text-xs text-slate-500 mr-2 tabular-nums">
                    {String(rule.number).padStart(2, '0')}.
                  </span>
                  {rule.title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">{rule.summary}</p>
              </div>
            ))}
          </div>
        )}

        {governanceTab === 'invariants' && (
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Product Invariants (Section 1.2)
              </h3>
              <ol className="space-y-2 text-xs text-slate-700 leading-relaxed">
                {PRODUCT_INVARIANTS.map((item, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span className="font-mono text-slate-400 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Initial Non-Goals Until Approved (Section 1.3)
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                {INITIAL_NON_GOALS.map((item, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span className="font-mono text-slate-400 shrink-0">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {governanceTab === 'conflict' && (
          <div className="mt-5 max-w-3xl">
            <p className="text-xs text-slate-600 mb-4">
              When instructions conflict, apply this strict precedence order. If two explicit user decisions conflict, stop and ask one concise question.
            </p>
            <ol className="divide-y divide-slate-200 border border-slate-200 rounded-md">
              {CONFLICT_HIERARCHY.map((level, idx) => (
                <li key={idx} className="px-4 py-3 flex items-baseline gap-4 text-sm">
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums shrink-0">
                    Priority {idx + 1}
                  </span>
                  <span className="text-slate-800">{level}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>
    </div>
  );
}
