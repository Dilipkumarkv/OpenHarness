import React, { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';
import type { HandoffState, PlanState, WorkItemDraft } from '../types/plan';
import { AGENT_PROMPTS } from '../data/masterPlanData';
import {
  buildNotesMarkdown,
  buildWorkItemText,
  downloadTextFile,
} from '../utils/exportMarkdown';

interface PromptsHandoffViewProps {
  state: PlanState;
  onUpdateHandoff: (patch: Partial<HandoffState>) => void;
  onUpdateWorkItem: (patch: Partial<WorkItemDraft>) => void;
  onNotify: (message: string) => void;
}

export function PromptsHandoffView({
  state,
  onUpdateHandoff,
  onUpdateWorkItem,
  onNotify,
}: PromptsHandoffViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'prompts' | 'notes' | 'workitem'>('prompts');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const notesMarkdown = buildNotesMarkdown(state);
  const notesLineCount = notesMarkdown.split('\n').length;
  const workItemText = buildWorkItemText(state.workItem);

  const copyText = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(`Copied ${label} to clipboard.`);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      onNotify('Clipboard unavailable — select and copy text manually.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Segmented sub-navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Agent Prompts, Session Handoff &amp; Work Items
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Sections 3, 11 &amp; 12 · Standardize every coding agent loop across sessions
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-md self-start">
          <button
            type="button"
            onClick={() => setActiveSubTab('prompts')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'prompts'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Section 12 Prompts
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('notes')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'notes'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            NOTES.md &amp; Handoff
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('workitem')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'workitem'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Work Item (WI-###)
          </button>
        </div>
      </div>

      {/* Section 12 Prompts */}
      {activeSubTab === 'prompts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {AGENT_PROMPTS.map((prompt) => {
            const isCopied = copiedId === prompt.id;
            return (
              <section
                key={prompt.id}
                className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono text-slate-500">
                        Section {prompt.section}
                      </p>
                      <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                        {prompt.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(prompt.id, prompt.body, `Prompt ${prompt.section}`)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {isCopied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">{prompt.whenToUse}</p>
                </div>

                <pre className="p-4 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                  {prompt.body}
                </pre>
              </section>
            );
          })}
        </div>
      )}

      {/* NOTES.md & Mandatory Handoff Builder */}
      {activeSubTab === 'notes' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="pb-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                Edit Session Handoff &amp; Architecture Map
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Section 3.1 &amp; 3.2 · Keep <code className="font-mono">docs/fork/NOTES.md</code> concise (~150 lines max) and free of secrets.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">Date</span>
                <input
                  type="date"
                  value={state.handoff.date}
                  onChange={(e) => onUpdateHandoff({ date: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">
                  Branch / commit
                </span>
                <input
                  type="text"
                  value={state.handoff.branchCommit}
                  onChange={(e) => onUpdateHandoff({ branchCommit: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Phase / work item
              </span>
              <input
                type="text"
                value={state.handoff.phaseWorkItem}
                onChange={(e) => onUpdateHandoff({ phaseWorkItem: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Done (1–3 bullets with real file paths)
              </span>
              <textarea
                rows={2}
                value={state.handoff.done}
                onChange={(e) => onUpdateHandoff({ done: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Verification (exact commands + PASS/FAIL/BLOCKED/NOT VERIFIED)
              </span>
              <input
                type="text"
                value={state.handoff.verification}
                onChange={(e) => onUpdateHandoff({ verification: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">
                  Diff review
                </span>
                <input
                  type="text"
                  value={state.handoff.diffReview}
                  onChange={(e) => onUpdateHandoff({ diffReview: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">
                  User decisions needed
                </span>
                <input
                  type="text"
                  value={state.handoff.userDecisionsNeeded}
                  onChange={(e) => onUpdateHandoff({ userDecisionsNeeded: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Risks / blockers
              </span>
              <input
                type="text"
                value={state.handoff.risksBlockers}
                onChange={(e) => onUpdateHandoff({ risksBlockers: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Next (exactly one bounded work item)
              </span>
              <input
                type="text"
                value={state.handoff.nextItem}
                onChange={(e) => onUpdateHandoff({ nextItem: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Architecture map (real paths &amp; symbols)
              </span>
              <textarea
                rows={5}
                value={state.handoff.architectureMap}
                onChange={(e) => onUpdateHandoff({ architectureMap: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Live <code className="font-mono text-sm">docs/fork/NOTES.md</code> Preview
                </h2>
                <p
                  className={`text-xs font-mono mt-0.5 tabular-nums ${
                    notesLineCount > 150 ? 'text-red-700 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {notesLineCount} / 150 line budget
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText('notes-md', notesMarkdown, 'NOTES.md')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedId === 'notes-md' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedId === 'notes-md' ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile('NOTES.md', notesMarkdown);
                    onNotify('Downloaded docs/fork/NOTES.md.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download NOTES.md
                </button>
              </div>
            </div>

            <pre className="p-4 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-[600px] overflow-y-auto">
              {notesMarkdown}
            </pre>
          </section>
        </div>
      )}

      {/* Section 11 Work Item Builder */}
      {activeSubTab === 'workitem' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="pb-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                Section 11 Work-Item Specification
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Keep tasks small enough to inspect, implement, verify, and review in one loop.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">ID</span>
                <input
                  type="text"
                  value={state.workItem.id}
                  onChange={(e) => onUpdateWorkItem({ id: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="block text-xs font-medium text-slate-700 mb-1">Title</span>
                <input
                  type="text"
                  value={state.workItem.title}
                  onChange={(e) => onUpdateWorkItem({ title: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">Phase</span>
                <input
                  type="text"
                  value={state.workItem.phase}
                  onChange={(e) => onUpdateWorkItem({ phase: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">Feature(s)</span>
                <input
                  type="text"
                  value={state.workItem.features}
                  onChange={(e) => onUpdateWorkItem({ features: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 mb-1">Decision(s)</span>
                <input
                  type="text"
                  value={state.workItem.decisions}
                  onChange={(e) => onUpdateWorkItem({ decisions: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                />
              </label>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                In scope
              </span>
              <input
                type="text"
                value={state.workItem.inScope}
                onChange={(e) => onUpdateWorkItem({ inScope: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Out of scope
              </span>
              <input
                type="text"
                value={state.workItem.outOfScope}
                onChange={(e) => onUpdateWorkItem({ outOfScope: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Verification commands / tests
              </span>
              <input
                type="text"
                value={state.workItem.verificationCommands}
                onChange={(e) => onUpdateWorkItem({ verificationCommands: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1">
                Rollback / recovery
              </span>
              <input
                type="text"
                value={state.workItem.rollback}
                onChange={(e) => onUpdateWorkItem({ rollback: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
              />
            </label>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Formatted Work Item Template
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paste directly into <code className="font-mono">docs/fork/implementation/work-items.md</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText('work-item', workItemText, `Work Item ${state.workItem.id}`)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === 'work-item' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedId === 'work-item' ? 'Copied' : 'Copy Template'}
              </button>
            </div>

            <pre className="p-4 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto">
              {workItemText}
            </pre>
          </section>
        </div>
      )}
    </div>
  );
}
