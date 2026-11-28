import React, { useState } from 'react';
import { Plus, CheckSquare, Square, ShieldAlert } from 'lucide-react';
import type { FeatureDecisionState, FeatureRecord } from '../types/plan';
import { FEATURE_IMPACT_CHECKLIST } from '../data/masterPlanData';

interface FeaturesViewProps {
  features: FeatureRecord[];
  onAddFeature: (feature: Omit<FeatureRecord, 'id' | 'impactChecklistCompleted'>) => void;
  onUpdateFeature: (id: string, patch: Partial<FeatureRecord>) => void;
  onToggleImpactItem: (featureId: string, index: number) => void;
  onNotify: (message: string) => void;
}

const FEATURE_DECISION_STATES: FeatureDecisionState[] = [
  'UNDECIDED / PRESERVE',
  'KEEP',
  'MODIFY',
  'REPLACE',
  'REMOVE',
  'DISABLE',
  'DEFER',
];

function decisionColor(decision: FeatureDecisionState): string {
  switch (decision) {
    case 'KEEP':
      return 'text-emerald-700';
    case 'MODIFY':
    case 'REPLACE':
    case 'DISABLE':
      return 'text-amber-700';
    case 'REMOVE':
      return 'text-red-700';
    default:
      return 'text-slate-700';
  }
}

export function FeaturesView({
  features,
  onAddFeature,
  onUpdateFeature,
  onToggleImpactItem,
  onNotify,
}: FeaturesViewProps) {
  const [selectedId, setSelectedId] = useState<string>(features[0]?.id ?? 'FEAT-001');
  const [filterState, setFilterState] = useState<string>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newPaths, setNewPaths] = useState('');
  const [newDeps, setNewDeps] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const filteredFeatures = features.filter((f) =>
    filterState === 'ALL' ? true : f.decision === filterState
  );

  const selected = features.find((f) => f.id === selectedId) ?? features[0];
  const checklistCount = selected
    ? selected.impactChecklistCompleted.filter(Boolean).length
    : 0;

  const handleCreateFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddFeature({
      name: newName.trim(),
      behaviorAndPaths: newPaths.trim() || 'Source paths pending inspection',
      dependenciesAndPermissions: newDeps.trim() || 'Dependencies pending inspection',
      decision: 'UNDECIDED / PRESERVE',
      scopeNotes:
        newNotes.trim() || 'Discovered during reconnaissance; preserved by default.',
      decidedDate: '',
    });
    setNewName('');
    setNewPaths('');
    setNewDeps('');
    setNewNotes('');
    setShowAddForm(false);
    onNotify('Added discovered upstream feature with default UNDECIDED / PRESERVE status.');
  };

  const handleDecisionChange = (feature: FeatureRecord, nextState: FeatureDecisionState) => {
    const today = new Date().toISOString().slice(0, 10);
    onUpdateFeature(feature.id, {
      decision: nextState,
      decidedDate: nextState === 'UNDECIDED / PRESERVE' ? '' : feature.decidedDate || today,
    });
    if (nextState === 'REMOVE' || nextState === 'DISABLE' || nextState === 'REPLACE') {
      onNotify(
        `Updated ${feature.id} to ${nextState}. Verify all 10 items in the Section 0.6 Impact Checklist before implementation.`
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & v3 Preserve-by-Default Notice */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-medium text-slate-500">
              Section 0.5 &amp; Section 9 · Strict v3 Preserve-by-Default Governance
            </p>
            <h1 className="text-xl font-semibold text-slate-900">
              Feature Decision Register
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every discovered upstream AndroidHarness subsystem starts as{' '}
              <code className="font-mono text-xs font-semibold text-slate-800">UNDECIDED / PRESERVE</code>.
              An AI agent cannot independently remove, disable, or materially alter a feature. Only raise a feature decision when it directly affects an approved workflow or creates a material risk.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {showAddForm ? 'Close Form' : 'Log Discovered Feature'}
          </button>
        </div>

        {/* Add Feature Inline Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateFeature}
            className="mt-6 pt-6 border-t border-slate-200 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">
                  Feature / subsystem name
                </span>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Shizuku Shell Backend"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">
                  Dependencies / data / permissions
                </span>
                <input
                  type="text"
                  value={newDeps}
                  onChange={(e) => setNewDeps(e.target.value)}
                  placeholder="e.g. Shizuku binder permission, local workspace prefs"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
            </div>
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Verified current behavior &amp; real source paths / symbols
              </span>
              <textarea
                rows={2}
                value={newPaths}
                onChange={(e) => setNewPaths(e.target.value)}
                placeholder="app/src/main/java/... (cite actual checked-out files, never README guesses)"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Initial scope / notes (automatically assigned UNDECIDED / PRESERVE)
              </span>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="No decision needed yet; preserve upstream behavior."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
              >
                Save as UNDECIDED / PRESERVE
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Filter bar + Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md">
            {['ALL', ...FEATURE_DECISION_STATES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterState(st)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  filterState === st
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st === 'ALL' ? `All (${features.length})` : st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 w-28">Feature ID</th>
                <th className="py-3 px-4">Subsystem</th>
                <th className="py-3 px-4">Source paths &amp; behavior</th>
                <th className="py-3 px-4 w-56">User decision</th>
                <th className="py-3 px-4 w-28 text-right">Impact check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredFeatures.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-6 text-center text-sm text-slate-500">
                    No features currently in state <span className="font-mono">{filterState}</span>.
                  </td>
                </tr>
              ) : (
                filteredFeatures.map((feat) => {
                  const doneImpact = feat.impactChecklistCompleted.filter(Boolean).length;
                  const isSelected = selected?.id === feat.id;
                  return (
                    <tr
                      key={feat.id}
                      onClick={() => setSelectedId(feat.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800 tabular-nums">
                        {feat.id}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">{feat.name}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-md">
                        {feat.behaviorAndPaths}
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          aria-label={`Decision for ${feat.id}`}
                          value={feat.decision}
                          onChange={(e) =>
                            handleDecisionChange(feat, e.target.value as FeatureDecisionState)
                          }
                          className={`w-full text-xs font-mono font-semibold bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600 cursor-pointer ${decisionColor(feat.decision)}`}
                        >
                          {FEATURE_DECISION_STATES.map((st) => (
                            <option key={st} value={st} className="text-slate-900">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {doneImpact} / 10
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Feature Detail + Section 0.6 Impact Checklist */}
      {selected && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs font-mono text-slate-500">
                {selected.id} · {selected.decision}
              </p>
              <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                {selected.name}
              </h2>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Current behavior &amp; source paths / symbols
              </span>
              <textarea
                rows={3}
                value={selected.behaviorAndPaths}
                onChange={(e) =>
                  onUpdateFeature(selected.id, { behaviorAndPaths: e.target.value })
                }
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Dependencies, stored data, settings &amp; permissions
              </span>
              <textarea
                rows={2}
                value={selected.dependenciesAndPermissions}
                onChange={(e) =>
                  onUpdateFeature(selected.id, {
                    dependenciesAndPermissions: e.target.value,
                  })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Recorded user scope, rationale &amp; rollback notes
              </span>
              <textarea
                rows={3}
                value={selected.scopeNotes}
                onChange={(e) =>
                  onUpdateFeature(selected.id, { scopeNotes: e.target.value })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Section 0.6 Major Feature-Change Impact Checklist
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Complete before requesting user approval to MODIFY, REPLACE, DISABLE, or REMOVE {selected.id}.
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums shrink-0">
                {checklistCount} / 10
              </span>
            </div>

            {selected.decision === 'REMOVE' && checklistCount < 10 && (
              <div className="p-3 border border-red-200 bg-red-50 rounded-md flex items-start gap-2.5 text-xs text-red-800">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  REMOVE requires complete dependency, data migration, permissions, test, and rollback analysis before execution.
                </span>
              </div>
            )}

            <ul className="divide-y divide-slate-200 border border-slate-200 rounded-md">
              {FEATURE_IMPACT_CHECKLIST.map((item, idx) => {
                const checked = selected.impactChecklistCompleted[idx] ?? false;
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => onToggleImpactItem(selected.id, idx)}
                      className="w-full px-3.5 py-2.5 flex items-start gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={`text-xs leading-relaxed ${
                          checked ? 'text-slate-500 line-through' : 'text-slate-800'
                        }`}
                      >
                        <span className="font-mono text-slate-400 mr-1.5 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
