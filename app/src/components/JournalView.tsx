import React, { useMemo, useState } from 'react';
import { Check, Edit3, RefreshCw, Search, Trash2 } from 'lucide-react';
import { JOURNAL_PROMPTS, MOOD_OPTIONS } from '../data/mindnestData';
import { JournalEntry, MoodId } from '../types/mindnest';

interface JournalViewProps {
  entries: JournalEntry[];
  prompts?: string[];
  onAddEntry: (title: string, content: string, mood: MoodId, promptUsed?: string) => void;
  onUpdateEntry: (id: string, title: string, content: string, mood: MoodId) => void;
  onDeleteEntry: (id: string) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  entries,
  prompts,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}) => {
  const activePrompts = prompts && prompts.length > 0 ? prompts : JOURNAL_PROMPTS;
  const [promptIndex, setPromptIndex] = useState(0);
  const [usePrompt, setUsePrompt] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<MoodId>('grounded');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterMood, setFilterMood] = useState<MoodId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const activePrompt = activePrompts[promptIndex % activePrompts.length];

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      const moodMatch = filterMood === 'all' || entry.mood === filterMood;
      const textMatch =
        !q ||
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        (entry.promptUsed ?? '').toLowerCase().includes(q);
      return moodMatch && textMatch;
    });
  }, [entries, filterMood, searchQuery]);

  const handleNextPrompt = () => {
    setPromptIndex((idx) => (idx + 1) % activePrompts.length);
  };

  const handleStartEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood);
    setUsePrompt(false);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setMood('grounded');
    setUsePrompt(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const finalTitle =
      title.trim() ||
      new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date());

    if (editingId) {
      onUpdateEntry(editingId, finalTitle, content.trim(), mood);
      setEditingId(null);
    } else {
      onAddEntry(finalTitle, content.trim(), mood, usePrompt ? activePrompt : undefined);
    }

    setTitle('');
    setContent('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2800);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-[Poppins] text-2xl sm:text-3xl font-semibold text-on-surface dark:text-on-night-surface">
          Mindful Journal
        </h1>
        <p className="text-sm text-on-surface-muted dark:text-on-night-container max-w-xl">
          A private space to set down thoughts, notice small comforts, or reflect with a gentle prompt.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Writing Canvas */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-[Poppins] text-base font-semibold text-on-surface dark:text-on-night-surface">
              {editingId ? 'Edit reflection' : 'New reflection'}
            </h2>
            {!editingId ? (
              <button
                type="button"
                onClick={() => setUsePrompt((v) => !v)}
                className="text-xs font-medium text-primary-deep dark:text-primary hover:underline"
              >
                {usePrompt ? 'Write freeform' : 'Show prompt'}
              </button>
            ) : null}
          </div>

          {usePrompt && !editingId ? (
            <div className="rounded-2xl bg-primary-container/70 dark:bg-night-surface/70 p-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-[11px] font-medium text-on-primary-container/75 dark:text-on-night-container/75">
                  Today’s prompt
                </p>
                <p className="text-sm font-medium text-on-primary-container dark:text-on-night-surface leading-relaxed">
                  {activePrompt}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNextPrompt}
                aria-label="Try another prompt"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-surface-container-lowest/80 dark:bg-night-container flex items-center justify-center text-on-surface dark:text-on-night-surface hover:bg-surface-container-lowest transition-colors shrink-0"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          <div className="space-y-2">
            <label htmlFor="journal-title" className="block text-xs font-medium text-on-surface-muted dark:text-on-night-container">
              Title (optional)
            </label>
            <input
              id="journal-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give this reflection a quiet heading..."
              className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-surface-container-low/50 dark:bg-night-surface/60 border border-outline-variant dark:border-white/15 text-sm text-on-surface dark:text-on-night-surface placeholder:text-on-surface-muted/60 dark:placeholder:text-on-night-container/50 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="journal-body" className="block text-xs font-medium text-on-surface-muted dark:text-on-night-container">
              Your thoughts
            </label>
            <textarea
              id="journal-body"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write slowly. Only say what feels true right now..."
              required
              className="w-full px-4 py-3 rounded-2xl bg-surface-container-low/50 dark:bg-night-surface/60 border border-outline-variant dark:border-white/15 text-sm leading-relaxed text-on-surface dark:text-on-night-surface placeholder:text-on-surface-muted/60 dark:placeholder:text-on-night-container/50 focus:outline-none focus:ring-2 focus:ring-primary resize-y"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-on-surface-muted dark:text-on-night-container">
              Emotional tone
            </p>
            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((opt) => {
                const selected = mood === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMood(opt.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-primary-deep dark:bg-primary text-white dark:text-on-primary border-primary-deep dark:border-primary'
                        : 'bg-surface-container-low/60 dark:bg-night-surface/50 text-on-surface dark:text-on-night-surface border-outline-variant dark:border-white/10 hover:bg-surface-container-low'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-primary-deep dark:bg-primary text-white dark:text-on-primary text-sm font-medium hover:opacity-95 transition-opacity inline-flex items-center gap-2 whitespace-nowrap"
            >
              {savedNotice ? <Check className="w-4 h-4" /> : null}
              <span>{editingId ? 'Save Changes' : savedNotice ? 'Saved to Journal' : 'Save Reflection'}</span>
            </button>

            {editingId ? (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        {/* Right: Reflection Archive */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-on-surface-muted dark:text-on-night-container absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search past reflections..."
                aria-label="Search past reflections"
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-surface-container-low/60 dark:bg-night-surface/60 border border-outline-variant dark:border-white/15 text-sm text-on-surface dark:text-on-night-surface placeholder:text-on-surface-muted/60 dark:placeholder:text-on-night-container/50 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 bg-surface-container-low/70 dark:bg-night-surface/60 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setFilterMood('all')}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  filterMood === 'all'
                    ? 'bg-surface-container-lowest dark:bg-night-container text-on-surface dark:text-on-night-surface shadow-sm'
                    : 'text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface'
                }`}
              >
                All ({entries.length})
              </button>
              {MOOD_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilterMood(opt.id)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    filterMood === opt.id
                      ? 'bg-surface-container-lowest dark:bg-night-container text-on-surface dark:text-on-night-surface shadow-sm'
                      : 'text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {filteredEntries.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm font-medium text-on-surface dark:text-on-night-surface">
                  No reflections match this view
                </p>
                <p className="text-xs text-on-surface-muted dark:text-on-night-container">
                  Try clearing your search or writing a new note on the left.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-outline-variant dark:divide-white/10">
                {filteredEntries.map((entry) => {
                  const dateLabel = new Intl.DateTimeFormat('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  }).format(new Date(entry.createdAt));

                  return (
                    <article key={entry.id} className="py-5 first:pt-2 last:pb-1 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-muted dark:text-on-night-container">
                            <span className="capitalize font-medium text-primary-deep dark:text-primary">
                              {entry.mood}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{dateLabel}</span>
                          </div>
                          <h3 className="font-[Poppins] text-base font-semibold text-on-surface dark:text-on-night-surface">
                            {entry.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(entry)}
                            aria-label={`Edit ${entry.title}`}
                            className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface hover:bg-surface-container-low dark:hover:bg-night-surface transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteEntry(entry.id)}
                            aria-label={`Delete ${entry.title}`}
                            className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-on-surface-muted dark:text-on-night-container hover:text-error hover:bg-surface-container-low dark:hover:bg-night-surface transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {entry.promptUsed ? (
                        <p className="text-xs italic text-on-surface-muted dark:text-on-night-container">
                          Prompt: {entry.promptUsed}
                        </p>
                      ) : null}

                      <p className="text-sm text-on-surface dark:text-on-night-surface/90 leading-relaxed whitespace-pre-line">
                        {entry.content}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
