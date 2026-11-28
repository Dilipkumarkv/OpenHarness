/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  LayoutGrid,
  ListChecks,
  Scale,
  Layers,
  ShieldAlert,
  TerminalSquare,
  Download,
  RotateCcw,
  Menu,
  X,
} from 'lucide-react';
import type {
  BaselineEvidence,
  DecisionRecord,
  FeatureRecord,
  HandoffState,
  PhaseStatus,
  PlanState,
  RiskRecord,
  WorkItemDraft,
} from './types/plan';
import { DEFAULT_PLAN_STATE } from './data/masterPlanData';
import {
  buildMasterPlanSnapshotMarkdown,
  downloadTextFile,
} from './utils/exportMarkdown';
import { OverviewView } from './components/OverviewView';
import { PhasesView } from './components/PhasesView';
import { DecisionsView } from './components/DecisionsView';
import { FeaturesView } from './components/FeaturesView';
import { RisksView } from './components/RisksView';
import { PromptsHandoffView } from './components/PromptsHandoffView';

type NavKey = 'overview' | 'phases' | 'decisions' | 'features' | 'risks' | 'prompts';

const STORAGE_KEY = 'androidharness_fork_master_plan_v3_state';

const NAV_ITEMS: { key: NavKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'overview', label: 'Overview & Status', icon: LayoutGrid },
  { key: 'phases', label: 'Phases 0–6', icon: ListChecks },
  { key: 'decisions', label: 'Decisions', icon: Scale },
  { key: 'features', label: 'Feature Register', icon: Layers },
  { key: 'risks', label: 'Risk Register', icon: ShieldAlert },
  { key: 'prompts', label: 'Prompts & Handoff', icon: TerminalSquare },
];

function loadInitialState(): PlanState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PLAN_STATE;
    const parsed = JSON.parse(raw) as Partial<PlanState>;
    return {
      phases: parsed.phases?.length === 7 ? parsed.phases : DEFAULT_PLAN_STATE.phases,
      decisions:
        parsed.decisions?.length ? parsed.decisions : DEFAULT_PLAN_STATE.decisions,
      features:
        parsed.features?.length ? parsed.features : DEFAULT_PLAN_STATE.features,
      risks: parsed.risks?.length ? parsed.risks : DEFAULT_PLAN_STATE.risks,
      baseline: { ...DEFAULT_PLAN_STATE.baseline, ...(parsed.baseline ?? {}) },
      handoff: { ...DEFAULT_PLAN_STATE.handoff, ...(parsed.handoff ?? {}) },
      workItem: { ...DEFAULT_PLAN_STATE.workItem, ...(parsed.workItem ?? {}) },
    };
  } catch {
    return DEFAULT_PLAN_STATE;
  }
}

export default function App() {
  const [planState, setPlanState] = useState<PlanState>(loadInitialState);
  const [activeNav, setActiveNav] = useState<NavKey>('overview');
  const [selectedPhaseNumber, setSelectedPhaseNumber] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(planState));
    } catch {
      // Ignore storage quota errors in private contexts
    }
  }, [planState]);

  const notify = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleUpdatePhaseStatus = (phaseNumber: number, status: PhaseStatus) => {
    setPlanState((prev) => ({
      ...prev,
      phases: prev.phases.map((p) =>
        p.number === phaseNumber ? { ...p, status } : p
      ),
    }));
    notify(`Updated Phase ${phaseNumber} status to ${status}.`);
  };

  const handleToggleCriterion = (phaseNumber: number, criterionId: string) => {
    setPlanState((prev) => ({
      ...prev,
      phases: prev.phases.map((p) =>
        p.number === phaseNumber
          ? {
              ...p,
              exitCriteria: p.exitCriteria.map((c) =>
                c.id === criterionId ? { ...c, done: !c.done } : c
              ),
            }
          : p
      ),
    }));
  };

  const handleUpdatePhaseNotes = (phaseNumber: number, notes: string) => {
    setPlanState((prev) => ({
      ...prev,
      phases: prev.phases.map((p) =>
        p.number === phaseNumber ? { ...p, notes } : p
      ),
    }));
  };

  const handleUpdateBaseline = (patch: Partial<BaselineEvidence>) => {
    setPlanState((prev) => ({
      ...prev,
      baseline: { ...prev.baseline, ...patch },
    }));
  };

  const handleUpdateDecision = (id: string, patch: Partial<DecisionRecord>) => {
    setPlanState((prev) => ({
      ...prev,
      decisions: prev.decisions.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const handleAddFeature = (
    feature: Omit<FeatureRecord, 'id' | 'impactChecklistCompleted'>
  ) => {
    setPlanState((prev) => {
      const nextNum = prev.features.length + 1;
      const id = `FEAT-${String(nextNum).padStart(3, '0')}`;
      return {
        ...prev,
        features: [
          ...prev.features,
          {
            ...feature,
            id,
            impactChecklistCompleted: Array(10).fill(false),
          },
        ],
      };
    });
  };

  const handleUpdateFeature = (id: string, patch: Partial<FeatureRecord>) => {
    setPlanState((prev) => ({
      ...prev,
      features: prev.features.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  };

  const handleToggleImpactItem = (featureId: string, index: number) => {
    setPlanState((prev) => ({
      ...prev,
      features: prev.features.map((f) =>
        f.id === featureId
          ? {
              ...f,
              impactChecklistCompleted: f.impactChecklistCompleted.map((v, i) =>
                i === index ? !v : v
              ),
            }
          : f
      ),
    }));
  };

  const handleUpdateRisk = (id: string, patch: Partial<RiskRecord>) => {
    setPlanState((prev) => ({
      ...prev,
      risks: prev.risks.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const handleAddRisk = (risk: Omit<RiskRecord, 'id'>) => {
    setPlanState((prev) => {
      const nextNum = prev.risks.length + 1;
      const id = `R-${String(nextNum).padStart(3, '0')}`;
      return {
        ...prev,
        risks: [...prev.risks, { ...risk, id }],
      };
    });
  };

  const handleUpdateHandoff = (patch: Partial<HandoffState>) => {
    setPlanState((prev) => ({
      ...prev,
      handoff: { ...prev.handoff, ...patch },
    }));
  };

  const handleUpdateWorkItem = (patch: Partial<WorkItemDraft>) => {
    setPlanState((prev) => ({
      ...prev,
      workItem: { ...prev.workItem, ...patch },
    }));
  };

  const handleExportSnapshot = () => {
    const md = buildMasterPlanSnapshotMarkdown(planState);
    downloadTextFile('FORK_MASTER_PLAN_SNAPSHOT.md', md);
    notify('Exported updated register snapshot as FORK_MASTER_PLAN_SNAPSHOT.md.');
  };

  const handleResetAll = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setPlanState(DEFAULT_PLAN_STATE);
    setConfirmReset(false);
    notify('Reset workbench state to clean Master Plan v3.0 defaults.');
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.key === activeNav) ?? NAV_ITEMS[0];

  const handleSelectPhaseFromOverview = (phaseNumber: number) => {
    setSelectedPhaseNumber(phaseNumber);
    setActiveNav('phases');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            AndroidHarness Fork
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveNav(item.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2">
          <p className="text-xs text-slate-500">
            Spec v3.0 · Local persistence
          </p>
          <button
            type="button"
            onClick={handleResetAll}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {confirmReset ? 'Click again to confirm reset' : 'Reset to v3.0 Defaults'}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-sm font-bold text-slate-900">AndroidHarness Fork</span>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.key);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="h-16 px-4 sm:px-8 bg-white border-b border-slate-200 flex items-center justify-between gap-6 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 whitespace-nowrap">FORK_MASTER_PLAN.md</span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {activeNavMeta.label}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleExportSnapshot}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Snapshot
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-8 max-w-[1280px] w-full mx-auto">
          {activeNav === 'overview' && (
            <OverviewView
              state={planState}
              onUpdatePhaseStatus={handleUpdatePhaseStatus}
              onUpdateBaseline={handleUpdateBaseline}
              onSelectPhase={handleSelectPhaseFromOverview}
              onNotify={notify}
            />
          )}

          {activeNav === 'phases' && (
            <PhasesView
              phases={planState.phases}
              selectedPhaseNumber={selectedPhaseNumber}
              onSelectPhase={setSelectedPhaseNumber}
              onToggleCriterion={handleToggleCriterion}
              onUpdatePhaseStatus={handleUpdatePhaseStatus}
              onUpdatePhaseNotes={handleUpdatePhaseNotes}
            />
          )}

          {activeNav === 'decisions' && (
            <DecisionsView
              decisions={planState.decisions}
              onUpdateDecision={handleUpdateDecision}
              onNotify={notify}
            />
          )}

          {activeNav === 'features' && (
            <FeaturesView
              features={planState.features}
              onAddFeature={handleAddFeature}
              onUpdateFeature={handleUpdateFeature}
              onToggleImpactItem={handleToggleImpactItem}
              onNotify={notify}
            />
          )}

          {activeNav === 'risks' && (
            <RisksView
              risks={planState.risks}
              onUpdateRisk={handleUpdateRisk}
              onAddRisk={handleAddRisk}
              onNotify={notify}
            />
          )}

          {activeNav === 'prompts' && (
            <PromptsHandoffView
              state={planState}
              onUpdateHandoff={handleUpdateHandoff}
              onUpdateWorkItem={handleUpdateWorkItem}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Transient Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-md shadow-lg border border-slate-700"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
