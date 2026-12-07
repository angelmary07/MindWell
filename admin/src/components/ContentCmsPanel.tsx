import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi, CmsPattern, CmsPrompt } from '../api/adminClient';

interface ContentCmsPanelProps {
  patterns: CmsPattern[];
  prompts: CmsPrompt[];
  onRefresh: () => Promise<void>;
}

export const ContentCmsPanel: React.FC<ContentCmsPanelProps> = ({
  patterns,
  prompts,
  onRefresh,
}) => {
  const [promptText, setPromptText] = useState('');
  const [promptCategory, setPromptCategory] = useState('reflection');
  const [patternName, setPatternName] = useState('');
  const [patternDesc, setPatternDesc] = useState('');
  const [patternBestFor, setPatternBestFor] = useState('Midday calm');
  const [inhaleSec, setInhaleSec] = useState(4);
  const [holdTopSec, setHoldTopSec] = useState(2);
  const [exhaleSec, setExhaleSec] = useState(6);
  const [busy, setBusy] = useState(false);

  const handleAddPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText.trim()) return;
    setBusy(true);
    try {
      await adminApi.createPrompt(promptText.trim(), promptCategory);
      setPromptText('');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleAddPattern = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patternName.trim() || !patternDesc.trim()) return;
    setBusy(true);
    try {
      await adminApi.createPattern({
        name: patternName.trim(),
        description: patternDesc.trim(),
        bestFor: patternBestFor.trim(),
        inhaleSec,
        holdTopSec,
        exhaleSec,
        holdBottomSec: 0,
        defaultCycles: 4,
      });
      setPatternName('');
      setPatternDesc('');
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Journal Prompts CMS */}
      <div className="lg:col-span-6 rounded-2xl bg-surface-card border border-outline p-6 space-y-5">
        <div>
          <h2 className="font-[Poppins] text-base font-semibold text-on-surface">
            Journal Prompts CMS
          </h2>
          <p className="text-xs text-on-surface-muted">
            Active prompts appear directly inside the MindNest user app.
          </p>
        </div>

        <form onSubmit={handleAddPrompt} className="space-y-3">
          <textarea
            rows={2}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Write a calm reflection prompt..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex items-center gap-2">
            <select
              value={promptCategory}
              onChange={(e) => setPromptCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-outline bg-surface text-xs"
            >
              <option value="reflection">Reflection</option>
              <option value="gratitude">Gratitude</option>
              <option value="compassion">Compassion</option>
              <option value="somatic">Somatic</option>
              <option value="release">Release</option>
            </select>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[36px] px-4 py-2 rounded-xl bg-primary-deep text-white text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-95 disabled:opacity-60"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publish Prompt</span>
            </button>
          </div>
        </form>

        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
          {prompts.map((pr) => (
            <div
              key={pr.id}
              className="p-3.5 rounded-xl border border-outline bg-surface flex items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <span className="inline-block font-mono text-[10px] uppercase px-2 py-0.5 rounded-full bg-primary-container text-primary-deep">
                  {pr.category}
                </span>
                <p className="text-xs text-on-surface leading-relaxed">{pr.promptText}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void adminApi.togglePrompt(pr.id, !pr.isActive).then(onRefresh)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                    pr.isActive
                      ? 'bg-secondary-container border-secondary text-emerald-900'
                      : 'bg-surface-card border-outline text-on-surface-muted'
                  }`}
                >
                  {pr.isActive ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => void adminApi.deletePrompt(pr.id).then(onRefresh)}
                  className="p-1.5 rounded-lg text-on-surface-muted hover:text-red-700 hover:bg-red-50"
                  aria-label="Delete prompt"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Breathing Patterns CMS */}
      <div className="lg:col-span-6 rounded-2xl bg-surface-card border border-outline p-6 space-y-5">
        <div>
          <h2 className="font-[Poppins] text-base font-semibold text-on-surface">
            Breathing Cadences CMS
          </h2>
          <p className="text-xs text-on-surface-muted">
            Manage guided rhythms synced to the Breathe Studio.
          </p>
        </div>

        <form onSubmit={handleAddPattern} className="space-y-3 p-4 rounded-xl bg-surface border border-outline">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={patternName}
              onChange={(e) => setPatternName(e.target.value)}
              placeholder="Pattern name (e.g. Afternoon Reset)"
              className="px-3 py-2 rounded-xl border border-outline bg-surface-card text-xs"
            />
            <input
              type="text"
              value={patternBestFor}
              onChange={(e) => setPatternBestFor(e.target.value)}
              placeholder="Best for..."
              className="px-3 py-2 rounded-xl border border-outline bg-surface-card text-xs"
            />
          </div>
          <input
            type="text"
            value={patternDesc}
            onChange={(e) => setPatternDesc(e.target.value)}
            placeholder="Short calming description"
            className="w-full px-3 py-2 rounded-xl border border-outline bg-surface-card text-xs"
          />
          <div className="grid grid-cols-3 gap-2">
            <label className="text-[11px] text-on-surface-muted">
              Inhale (s)
              <input
                type="number"
                min={1}
                max={12}
                value={inhaleSec}
                onChange={(e) => setInhaleSec(Number(e.target.value))}
                className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-outline bg-surface-card text-xs text-on-surface"
              />
            </label>
            <label className="text-[11px] text-on-surface-muted">
              Hold (s)
              <input
                type="number"
                min={0}
                max={12}
                value={holdTopSec}
                onChange={(e) => setHoldTopSec(Number(e.target.value))}
                className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-outline bg-surface-card text-xs text-on-surface"
              />
            </label>
            <label className="text-[11px] text-on-surface-muted">
              Exhale (s)
              <input
                type="number"
                min={1}
                max={12}
                value={exhaleSec}
                onChange={(e) => setExhaleSec(Number(e.target.value))}
                className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-outline bg-surface-card text-xs text-on-surface"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="min-h-[36px] px-4 py-2 rounded-xl bg-primary-deep text-white text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-95 disabled:opacity-60"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Breathing Pattern</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {patterns.map((p) => (
            <div
              key={p.id}
              className="p-3.5 rounded-xl border border-outline bg-surface flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold text-on-surface">{p.name}</p>
                  <span className="font-mono text-[11px] text-primary-deep">{p.cadenceLabel}</span>
                </div>
                <p className="text-[11px] text-on-surface-muted truncate mt-0.5">{p.description}</p>
              </div>
              <button
                type="button"
                onClick={() => void adminApi.togglePattern(p.id, !p.isActive).then(onRefresh)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border shrink-0 ${
                  p.isActive
                    ? 'bg-secondary-container border-secondary text-emerald-900'
                    : 'bg-surface-card border-outline text-on-surface-muted'
                }`}
              >
                {p.isActive ? 'Live' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
