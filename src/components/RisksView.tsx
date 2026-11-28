import React, { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type { RiskLevel, RiskRecord, RiskStatus } from '../types/plan';

interface RisksViewProps {
  risks: RiskRecord[];
  onUpdateRisk: (id: string, patch: Partial<RiskRecord>) => void;
  onAddRisk: (risk: Omit<RiskRecord, 'id'>) => void;
  onNotify: (message: string) => void;
}

const RISK_LEVELS: RiskLevel[] = ['Critical', 'High', 'Medium', 'Low'];
const RISK_STATUSES: RiskStatus[] = ['Open', 'Mitigated', 'Accepted Residual', 'Closed'];

function levelTone(level: RiskLevel): string {
  switch (level) {
    case 'Critical':
      return 'text-red-700 font-semibold';
    case 'High':
      return 'text-amber-700 font-semibold';
    case 'Medium':
      return 'text-slate-700 font-medium';
    default:
      return 'text-slate-500';
  }
}

export function RisksView({ risks, onUpdateRisk, onAddRisk, onNotify }: RisksViewProps) {
  const [levelFilter, setLevelFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(risks[0]?.id ?? 'R-001');
  const [showAdd, setShowAdd] = useState(false);

  const [newRiskText, setNewRiskText] = useState('');
  const [newLevel, setNewLevel] = useState<RiskLevel>('High');
  const [newMitigation, setNewMitigation] = useState('');

  const filtered = risks.filter((r) => {
    const matchesLevel = levelFilter === 'ALL' || r.level === levelFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.id.toLowerCase().includes(q) ||
      r.risk.toLowerCase().includes(q) ||
      r.mitigation.toLowerCase().includes(q);
    return matchesLevel && matchesQuery;
  });

  const selected = risks.find((r) => r.id === selectedId) ?? risks[0];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiskText.trim()) return;
    onAddRisk({
      risk: newRiskText.trim(),
      level: newLevel,
      mitigation: newMitigation.trim() || 'Mitigation and verification tests TBD',
      status: 'Open',
      evidence: '',
    });
    setNewRiskText('');
    setNewMitigation('');
    setShowAdd(false);
    onNotify('Added new risk entry to Section 10 Risk Register.');
  };

  return (
    <div className="space-y-8">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-medium text-slate-500">
              Section 10 · Threat &amp; Operational Risk Governance
            </p>
            <h1 className="text-xl font-semibold text-slate-900">Risk Register</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Update risk status only when verification evidence changes. Never lower risk severity merely because a mitigation is planned; record residual risk and explicit user acceptance where material.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {showAdd ? 'Close Form' : 'Log New Risk'}
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAddSubmit}
            className="mt-6 pt-6 border-t border-slate-200 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block md:col-span-2">
                <span className="block text-xs font-medium text-slate-700 mb-1">
                  Risk description
                </span>
                <input
                  type="text"
                  required
                  value={newRiskText}
                  onChange={(e) => setNewRiskText(e.target.value)}
                  placeholder="Describe concrete failure mode or threat..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">
                  Initial severity
                </span>
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as RiskLevel)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                >
                  {RISK_LEVELS.map((lv) => (
                    <option key={lv} value={lv}>
                      {lv}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Required mitigation &amp; verification evidence
              </span>
              <input
                type="text"
                value={newMitigation}
                onChange={(e) => setNewMitigation(e.target.value)}
                placeholder="Tests, guardrails, or policy checks required before closure..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
              >
                Add Risk
              </button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Filter + Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md self-start">
            {(['ALL', ...RISK_LEVELS] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevelFilter(lv)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  levelFilter === lv
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lv === 'ALL' ? `All (${risks.length})` : lv}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, risk, or mitigation..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 w-20">ID</th>
                <th className="py-3 px-4">Risk</th>
                <th className="py-3 px-4 w-24">Level</th>
                <th className="py-3 px-4">Mitigation required</th>
                <th className="py-3 px-4 w-44">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-6 text-center text-sm text-slate-500">
                    No matching risks found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const isSelected = selected?.id === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800 tabular-nums">
                        {item.id}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">{item.risk}</td>
                      <td className={`py-3 px-4 text-xs font-mono ${levelTone(item.level)}`}>
                        {item.level}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-md">
                        {item.mitigation}
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          aria-label={`Status for ${item.id}`}
                          value={item.status}
                          onChange={(e) =>
                            onUpdateRisk(item.id, { status: e.target.value as RiskStatus })
                          }
                          className="w-full text-xs font-mono bg-white border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-600 cursor-pointer"
                        >
                          {RISK_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Risk Evidence Editor */}
      {selected && (
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-mono text-slate-500">
                {selected.id} · Severity: {selected.level} · Status: {selected.status}
              </p>
              <h2 className="text-base font-semibold text-slate-900 mt-0.5">{selected.risk}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Required mitigation strategy
              </span>
              <textarea
                rows={3}
                value={selected.mitigation}
                onChange={(e) => onUpdateRisk(selected.id, { mitigation: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Verification evidence &amp; residual risk notes
              </span>
              <textarea
                rows={3}
                value={selected.evidence}
                onChange={(e) => onUpdateRisk(selected.id, { evidence: e.target.value })}
                placeholder="Cite passing tests, commits, ADR paths, or explicit user residual risk acceptance..."
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
          </div>
        </section>
      )}
    </div>
  );
}
