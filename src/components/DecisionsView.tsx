import React, { useState } from 'react';
import { Copy, Check, Edit3 } from 'lucide-react';
import type { DecisionRecord, DecisionStatus } from '../types/plan';
import { buildDecisionCard } from '../utils/exportMarkdown';

interface DecisionsViewProps {
  decisions: DecisionRecord[];
  onUpdateDecision: (id: string, patch: Partial<DecisionRecord>) => void;
  onNotify: (message: string) => void;
}

const DECISION_STATUSES: DecisionStatus[] = ['PENDING', 'DECIDED', 'DEFERRED', 'SUPERSEDED'];

function decisionStatusTone(status: DecisionStatus): string {
  switch (status) {
    case 'DECIDED':
      return 'text-emerald-700';
    case 'DEFERRED':
      return 'text-amber-700';
    case 'SUPERSEDED':
      return 'text-slate-500 line-through';
    default:
      return 'text-slate-600';
  }
}

export function DecisionsView({
  decisions,
  onUpdateDecision,
  onNotify,
}: DecisionsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(decisions[0]?.id ?? 'D-0001');
  const [cardWhyNow, setCardWhyNow] = useState(
    'Needed to lock the Phase 2 architecture before Phase 3 desktop MVP implementation.'
  );
  const [cardCurrentState, setCardCurrentState] = useState(
    'PENDING — no user decision recorded yet.'
  );
  const [cardRecommendation, setCardRecommendation] = useState('');
  const [cardImpact, setCardImpact] = useState(
    'Architecture, OS support, security posture, dependencies, and maintenance.'
  );
  const [copiedCard, setCopiedCard] = useState(false);

  const selected = decisions.find((d) => d.id === selectedId) ?? decisions[0];

  const decisionCardText = buildDecisionCard(
    selected,
    cardWhyNow,
    cardCurrentState,
    cardRecommendation,
    cardImpact
  );

  const handleCopyCard = async () => {
    try {
      await navigator.clipboard.writeText(decisionCardText);
      setCopiedCard(true);
      onNotify(`Copied Decision Card for ${selected.id}.`);
      setTimeout(() => setCopiedCard(false), 2000);
    } catch {
      onNotify('Clipboard unavailable — select and copy the Decision Card manually.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Decision Register Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              Architecture &amp; Product Decision Register
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Section 8 · D-0001 through D-0009 must be explicitly resolved or DEFERRED before Phase 2 acceptance. A recommendation is never approval.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {decisions.filter((d) => d.status === 'DECIDED').length} decided ·{' '}
            {decisions.filter((d) => d.status === 'PENDING').length} pending
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 w-24">ID</th>
                <th className="py-3 px-4">Topic</th>
                <th className="py-3 px-4">Options to evaluate</th>
                <th className="py-3 px-4">User choice</th>
                <th className="py-3 px-4 w-32">Status</th>
                <th className="py-3 px-4 w-24 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {decisions.map((item) => {
                const isSelected = item.id === selected.id;
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800 tabular-nums">
                      {item.id}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{item.topic}</td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-sm">
                      {item.optionsToEvaluate.join(' · ')}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-800">
                      {item.userChoice}
                      {item.decidedDate && (
                        <span className="block font-mono text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          {item.decidedDate}
                        </span>
                      )}
                    </td>
                    <td className={`py-3 px-4 font-mono text-xs font-semibold ${decisionStatusTone(item.status)}`}>
                      {item.status}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        {isSelected ? 'Editing' : 'Select'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Two-Column: Record Decision + Decision Card Generator */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Record User Choice */}
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="pb-4 border-b border-slate-200">
            <p className="text-xs font-mono text-slate-500">{selected.id}</p>
            <h2 className="text-base font-semibold text-slate-900 mt-0.5">
              Record User Decision — {selected.topic}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Only record an explicit user decision here. Never fill User Choice from an AI recommendation alone.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Quick-pick candidate option
              </span>
              <div className="flex flex-wrap gap-2">
                {selected.optionsToEvaluate.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      onUpdateDecision(selected.id, {
                        userChoice: opt,
                        status: 'DECIDED',
                        decidedDate: selected.decidedDate || new Date().toISOString().slice(0, 10),
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                      selected.userChoice === opt
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">Status</span>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    onUpdateDecision(selected.id, { status: e.target.value as DecisionStatus })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                >
                  {DECISION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">Decision date</span>
                <input
                  type="date"
                  value={selected.decidedDate}
                  onChange={(e) => onUpdateDecision(selected.id, { decidedDate: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Explicit user choice wording
              </span>
              <input
                type="text"
                value={selected.userChoice}
                onChange={(e) => onUpdateDecision(selected.id, { userChoice: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Approved scope &amp; constraints
              </span>
              <input
                type="text"
                value={selected.scope}
                onChange={(e) => onUpdateDecision(selected.id, { scope: e.target.value })}
                placeholder="Describe exact scope covered by this approval..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                ADR document path
              </span>
              <input
                type="text"
                value={selected.adrPath}
                onChange={(e) => onUpdateDecision(selected.id, { adrPath: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Rationale &amp; consequences
              </span>
              <textarea
                rows={3}
                value={selected.rationale}
                onChange={(e) => onUpdateDecision(selected.id, { rationale: e.target.value })}
                placeholder="Document trade-offs, rejected alternatives, and security/migration implications..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
          </div>
        </section>

        {/* Section 0.3 Mandatory Decision Card Builder */}
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Section 0.3 Decision Card Builder
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Present one Decision Card at a time when asking for approval.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyCard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedCard ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCard ? 'Copied' : 'Copy Card'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">Why now</span>
              <input
                type="text"
                value={cardWhyNow}
                onChange={(e) => setCardWhyNow(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">Current state</span>
              <input
                type="text"
                value={cardCurrentState}
                onChange={(e) => setCardCurrentState(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">Recommendation</span>
              <input
                type="text"
                value={cardRecommendation}
                onChange={(e) => setCardRecommendation(e.target.value)}
                placeholder="Option + reason (not approval)"
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">Impact areas</span>
              <input
                type="text"
                value={cardImpact}
                onChange={(e) => setCardImpact(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
          </div>

          <pre className="p-4 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto">
            {decisionCardText}
          </pre>
        </section>
      </div>
    </div>
  );
}
