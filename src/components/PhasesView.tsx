import React from 'react';
import { CheckSquare, Square, ChevronRight } from 'lucide-react';
import type { PhaseRecord, PhaseStatus } from '../types/plan';
import {
  AI_DEV_LOOP,
  CAPABILITY_LEVELS,
  CONNECTION_STATES,
  EXCEPTION_CONNECTION_STATES,
} from '../data/masterPlanData';

interface PhasesViewProps {
  phases: PhaseRecord[];
  selectedPhaseNumber: number;
  onSelectPhase: (phaseNumber: number) => void;
  onToggleCriterion: (phaseNumber: number, criterionId: string) => void;
  onUpdatePhaseStatus: (phaseNumber: number, status: PhaseStatus) => void;
  onUpdatePhaseNotes: (phaseNumber: number, notes: string) => void;
}

const PHASE_STATUSES: PhaseStatus[] = [
  'NOT STARTED',
  'IN PROGRESS',
  'BLOCKED',
  'NEEDS USER DECISION',
  'VERIFICATION',
  'ACCEPTED',
  'DEFERRED',
];

export function PhasesView({
  phases,
  selectedPhaseNumber,
  onSelectPhase,
  onToggleCriterion,
  onUpdatePhaseStatus,
  onUpdatePhaseNotes,
}: PhasesViewProps) {
  const phase = phases.find((p) => p.number === selectedPhaseNumber) ?? phases[0];
  const doneCriteria = phase.exitCriteria.filter((c) => c.done).length;

  return (
    <div className="space-y-8">
      {/* Phase selector strip */}
      <div className="bg-white border border-slate-200 rounded-lg p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {phases.map((p) => {
            const active = p.number === phase.number;
            const done = p.exitCriteria.filter((c) => c.done).length;
            return (
              <button
                key={p.number}
                type="button"
                onClick={() => onSelectPhase(p.number)}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="font-mono tabular-nums">Phase {p.number}</span>
                <span className={active ? 'text-slate-300 font-mono tabular-nums' : 'text-slate-400 font-mono tabular-nums'}>
                  {done}/{p.exitCriteria.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Phase Main Panel */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-mono text-slate-500">
              Section 4 · Phase {phase.number} of 6 · {doneCriteria} of {phase.exitCriteria.length} exit criteria checked
            </p>
            <h1 className="text-xl font-semibold text-slate-900">
              Phase {phase.number}: {phase.name}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">{phase.goal}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label className="text-xs font-medium text-slate-600" htmlFor="phase-status-select">
              Status
            </label>
            <select
              id="phase-status-select"
              value={phase.status}
              onChange={(e) => onUpdatePhaseStatus(phase.number, e.target.value as PhaseStatus)}
              className="px-3 py-1.5 text-xs font-mono font-medium bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              {PHASE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Two-column Work Steps + Exit Criteria */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 mb-3">
              Required Work Steps
            </h2>
            <ol className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              {phase.workSteps.map((step, index) => (
                <li key={index} className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Exit Criteria Checklist
              </h2>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {doneCriteria} / {phase.exitCriteria.length} verified
              </span>
            </div>
            <ul className="divide-y divide-slate-200 border border-slate-200 rounded-md">
              {phase.exitCriteria.map((criterion) => (
                <li key={criterion.id}>
                  <button
                    type="button"
                    onClick={() => onToggleCriterion(phase.number, criterion.id)}
                    className="w-full px-3.5 py-2.5 flex items-start gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    {criterion.done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <span
                      className={`text-sm leading-snug ${
                        criterion.done ? 'text-slate-500 line-through' : 'text-slate-800'
                      }`}
                    >
                      {criterion.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Phase Evidence Notes */}
        <div className="pt-5 border-t border-slate-200">
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              Phase {phase.number} evidence &amp; verification notes
            </span>
            <textarea
              rows={3}
              value={phase.notes}
              onChange={(e) => onUpdatePhaseNotes(phase.number, e.target.value)}
              placeholder="Record exact commands, commit SHAs, report paths, or blockers for this phase..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
            />
          </label>
        </div>
      </section>

      {/* Phase-Relevant Technical Reference: Capability Levels + Connection State Machine */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Desktop Capability Levels
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Section 1.4 · Separate product decisions, never one bundled permission
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-2.5 px-4 w-16">Level</th>
                  <th className="py-2.5 px-4">Capabilities</th>
                  <th className="py-2.5 px-4">Initial posture</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {CAPABILITY_LEVELS.map((cap) => (
                  <tr key={cap.level} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-mono font-semibold text-slate-700 tabular-nums">
                      L{cap.level}
                    </td>
                    <td className="py-2.5 px-4 text-slate-900">{cap.capabilities}</td>
                    <td className="py-2.5 px-4 text-slate-600">{cap.posture}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Connection State Machine (Section 3.2)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              UI and protocol must distinguish stored identity, network reachability, TLS identity, auth, capability grant, and operation approval.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {CONNECTION_STATES.map((stateName, idx) => (
                <React.Fragment key={stateName}>
                  <span className="font-mono text-xs font-medium text-slate-800 px-2.5 py-1.5 border border-slate-200 bg-slate-50 rounded">
                    {stateName}
                  </span>
                  {idx < CONNECTION_STATES.length - 1 && (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-600">
              <span className="font-medium text-slate-700">Fail-closed exception states:</span>{' '}
              <span className="font-mono text-slate-700">
                {EXCEPTION_CONNECTION_STATES.join(' · ')}
              </span>
            </p>
          </div>

          <div className="pt-5 border-t border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Required 10-Step AI Development Loop (Section 0.1)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              One bounded work item per loop · Max two focused fix attempts per defect before stopping
            </p>
            <ol className="mt-3 space-y-2 text-xs text-slate-700">
              {AI_DEV_LOOP.map((item) => (
                <li key={item.step} className="flex gap-2.5">
                  <span className="font-mono text-slate-400 tabular-nums shrink-0">
                    {String(item.step).padStart(2, '0')}.
                  </span>
                  <span>
                    <strong className="font-semibold text-slate-900">{item.label}:</strong>{' '}
                    {item.detail}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
