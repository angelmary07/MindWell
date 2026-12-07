import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, Moon, Sparkles, Wind } from 'lucide-react';
import {
  getDateKey,
  getRelativeDateKey,
  INTENTION_OPTIONS,
  LOCAL_IMAGES,
  MOOD_OPTIONS,
} from '../data/mindnestData';
import {
  BreathSessionLog,
  JournalEntry,
  MoodCheckIn,
  MoodId,
  UserPreferences,
  ViewRoute,
} from '../types/mindnest';
import { ResilientImage } from './ResilientImage';

interface HomeSanctuaryProps {
  prefs: UserPreferences;
  checkIns: MoodCheckIn[];
  journalEntries: JournalEntry[];
  breathLogs: BreathSessionLog[];
  onAddCheckIn: (mood: MoodId, note: string) => void;
  onNavigate: (view: ViewRoute) => void;
  onOpenOnboarding: () => void;
  onGenerateReflection?: () => Promise<{ reflection: string; source: string }>;
}

export const HomeSanctuary: React.FC<HomeSanctuaryProps> = ({
  prefs,
  checkIns,
  journalEntries,
  breathLogs,
  onAddCheckIn,
  onNavigate,
  onOpenOnboarding,
  onGenerateReflection,
}) => {
  const todayKey = getDateKey();
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [draftMood, setDraftMood] = useState<MoodId>('calm');
  const [draftNote, setDraftNote] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);
  const [reflectionText, setReflectionText] = useState<string | null>(null);
  const [reflectionSource, setReflectionSource] = useState<string | null>(null);
  const [reflectionLoading, setReflectionLoading] = useState(false);

  const handleRequestReflection = async () => {
    if (!onGenerateReflection) return;
    setReflectionLoading(true);
    try {
      const result = await onGenerateReflection();
      setReflectionText(result.reflection);
      setReflectionSource(result.source);
    } finally {
      setReflectionLoading(false);
    }
  };

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const formattedDate = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(new Date());
  }, []);

  const intentionLabel = useMemo(() => {
    return INTENTION_OPTIONS.find((item) => item.id === prefs.intention)?.title ?? 'Calm Space';
  }, [prefs.intention]);

  // 7-day interactive calendar strip
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const daysAgo = 6 - idx;
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);
      const key = getRelativeDateKey(daysAgo);
      const hasActivity =
        checkIns.some((c) => c.dateKey === key) ||
        journalEntries.some((j) => j.dateKey === key) ||
        breathLogs.some((b) => b.dateKey === key);
      return {
        key,
        weekday: new Intl.DateTimeFormat('en-US', { weekday: 'narrow' }).format(date),
        dayNum: date.getDate(),
        isToday: key === todayKey,
        hasActivity,
      };
    });
  }, [checkIns, journalEntries, breathLogs, todayKey]);

  const selectedDayStats = useMemo(() => {
    const minutes = breathLogs
      .filter((b) => b.dateKey === selectedDateKey)
      .reduce((acc, item) => acc + item.minutes, 0);
    const dayCheckIns = checkIns.filter((c) => c.dateKey === selectedDateKey);
    const dayJournals = journalEntries.filter((j) => j.dateKey === selectedDateKey);
    return {
      minutes,
      dayCheckIns,
      dayJournals,
    };
  }, [breathLogs, checkIns, journalEntries, selectedDateKey]);

  const activeStreakDays = useMemo(() => {
    let count = 0;
    for (let i = 0; i < 30; i++) {
      const key = getRelativeDateKey(i);
      const active =
        checkIns.some((c) => c.dateKey === key) ||
        journalEntries.some((j) => j.dateKey === key) ||
        breathLogs.some((b) => b.dateKey === key);
      if (active) {
        count += 1;
      } else if (i > 0) {
        break;
      }
    }
    return count;
  }, [checkIns, journalEntries, breathLogs]);

  const todayMinutes = useMemo(() => {
    return breathLogs
      .filter((b) => b.dateKey === todayKey)
      .reduce((sum, item) => sum + item.minutes, 0);
  }, [breathLogs, todayKey]);

  const progressRatio = Math.min(1, todayMinutes / Math.max(1, prefs.dailyGoalMinutes));
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const selectedMoodObj = MOOD_OPTIONS.find((m) => m.id === draftMood) ?? MOOD_OPTIONS[0];
  const latestTodayCheckIn = checkIns.find((c) => c.dateKey === todayKey);

  const handleSaveCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCheckIn(draftMood, draftNote.trim());
    setDraftNote('');
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3200);
  };

  return (
    <div className="space-y-8">
      {/* Hero Greeting & Intention Bar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-muted dark:text-on-night-container">
              <span>
                {formattedDate} <span aria-hidden="true">·</span> {intentionLabel}
              </span>
              <button
                type="button"
                onClick={onOpenOnboarding}
                className="hover:text-on-surface dark:hover:text-on-night-surface underline underline-offset-4 transition-colors"
              >
                Adjust intention
              </button>
            </div>
            <h1 className="font-[Poppins] text-2xl sm:text-3xl font-semibold text-on-surface dark:text-on-night-surface text-balance">
              {greeting}
              {prefs.name ? `, ${prefs.name}` : ''}. Take one unhurried breath.
            </h1>
            <p className="text-sm sm:text-[15px] text-on-surface-muted dark:text-on-night-container leading-relaxed max-w-xl">
              {latestTodayCheckIn
                ? `Earlier today you checked in as ${latestTodayCheckIn.mood}. Notice if anything has shifted—you can log another check-in anytime.`
                : 'Notice how your body and mind feel right now before moving into the next hour.'}
            </p>
          </div>

          {/* 7-Day Horizontal Date Scroller */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-on-surface-muted dark:text-on-night-container">
              This week’s rhythm
            </p>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {weekDays.map((day) => {
                const isSelected = day.key === selectedDateKey;
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => setSelectedDateKey(day.key)}
                    className={`min-h-[54px] py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors border ${
                      isSelected
                        ? 'bg-primary-deep dark:bg-primary text-white dark:text-on-primary border-primary-deep dark:border-primary'
                        : 'bg-surface-container-low/70 dark:bg-night-surface/60 text-on-surface dark:text-on-night-surface border-transparent hover:border-outline-variant dark:hover:border-white/15'
                    }`}
                  >
                    <span className="text-[11px] font-medium opacity-80">{day.weekday}</span>
                    <span className="text-sm font-semibold tabular-nums">{day.dayNum}</span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        day.hasActivity
                          ? isSelected
                            ? 'bg-secondary'
                            : 'bg-primary-deep dark:bg-primary'
                          : 'bg-transparent'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Metric Summary + Visual Sanctuary Banner */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-on-surface-muted dark:text-on-night-container">
                Today’s Pause
              </span>
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
                <circle
                  cx="28"
                  cy="28"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-surface-container-high dark:text-white/10"
                />
                <circle
                  cx="28"
                  cy="28"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="text-primary-deep dark:text-primary transition-all duration-300"
                />
              </svg>
            </div>
            <div>
              <p className="font-[Poppins] text-2xl font-semibold text-on-surface dark:text-on-night-surface tabular-nums">
                {todayMinutes} <span className="text-sm font-normal text-on-surface-muted dark:text-on-night-container">/ {prefs.dailyGoalMinutes} min</span>
              </p>
              <p className="text-xs text-on-surface-muted dark:text-on-night-container mt-1">
                {todayMinutes >= prefs.dailyGoalMinutes
                  ? 'Daily pause goal reached'
                  : `${prefs.dailyGoalMinutes - todayMinutes} min remaining today`}
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-secondary-container/70 dark:bg-night-container border border-outline-variant dark:border-white/10 p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-on-secondary-container dark:text-on-night-container">
                Quiet Streak
              </span>
              <Sparkles className="w-4 h-4 text-on-secondary-container dark:text-primary" />
            </div>
            <div>
              <p className="font-[Poppins] text-2xl font-semibold text-on-secondary-container dark:text-on-night-surface tabular-nums">
                {activeStreakDays} {activeStreakDays === 1 ? 'day' : 'days'}
              </p>
              <p className="text-xs text-on-secondary-container/80 dark:text-on-night-container mt-1">
                {journalEntries.length} saved {journalEntries.length === 1 ? 'note' : 'notes'}
              </p>
            </div>
          </div>

          {/* Sanctuary visual shortcut card */}
          <button
            type="button"
            onClick={() => onNavigate('breathe')}
            className="col-span-2 rounded-3xl overflow-hidden relative min-h-[144px] text-left border border-outline-variant dark:border-white/15 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ResilientImage
              src={LOCAL_IMAGES.sanctuaryHero}
              alt="Morning light on eucalyptus leaves"
              className="w-full h-full object-cover absolute inset-0 group-hover:scale-[1.02] transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/15" />
            <div className="relative z-10 p-5 h-full flex flex-col justify-end text-white">
              <span className="text-xs font-medium text-white/85">Guided Breath · 2–5 min</span>
              <div className="flex items-center justify-between gap-4 mt-1">
                <span className="font-[Poppins] text-lg font-medium">
                  Begin a gentle breathing reset
                </span>
                <span className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Main Content Split: Daily Mood Check-In + Selected Day Log */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Check-In Composer */}
        <form
          onSubmit={handleSaveCheckIn}
          className="lg:col-span-7 rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 p-6 sm:p-7 space-y-6"
        >
          <div className="space-y-1">
            <h2 className="font-[Poppins] text-lg font-semibold text-on-surface dark:text-on-night-surface">
              How does your mind feel right now?
            </h2>
            <p className="text-sm text-on-surface-muted dark:text-on-night-container">
              Choose the closest fit—no need to analyze it.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {MOOD_OPTIONS.map((mood) => {
              const selected = draftMood === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => setDraftMood(mood.id)}
                  className={`min-h-[68px] p-3 rounded-2xl border text-left transition-all duration-150 flex flex-col justify-between ${
                    selected
                      ? 'bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary border-primary-deep dark:border-primary shadow-sm'
                      : 'bg-surface-container-low/60 dark:bg-night-surface/60 text-on-surface dark:text-on-night-surface border-outline-variant dark:border-white/10 hover:bg-surface-container-low dark:hover:bg-night-surface'
                  }`}
                >
                  <span className="text-sm font-semibold">{mood.label}</span>
                  <span className="text-[11px] leading-tight opacity-80 mt-1">
                    {mood.description}
                  </span>
                </button>
              );
            })}
          </div>

          {/* MindNest Gentle Reflection Response */}
          <div className="rounded-2xl bg-surface-container-low/80 dark:bg-night-surface/70 p-4 space-y-1">
            <p className="text-xs font-medium text-primary-deep dark:text-primary">
              For feeling {selectedMoodObj.label.toLowerCase()}
            </p>
            <p className="text-sm text-on-surface dark:text-on-night-surface leading-relaxed">
              {selectedMoodObj.guidance}
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="checkin-note"
              className="block text-sm font-medium text-on-surface dark:text-on-night-surface"
            >
              Add a quiet note <span className="text-on-surface-muted dark:text-on-night-container font-normal">(optional)</span>
            </label>
            <textarea
              id="checkin-note"
              rows={2}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="What is sitting on your mind right now?"
              className="w-full px-4 py-3 rounded-2xl bg-surface-container-low/50 dark:bg-night-surface/60 border border-outline-variant dark:border-white/15 text-sm text-on-surface dark:text-on-night-surface placeholder:text-on-surface-muted/60 dark:placeholder:text-on-night-container/50 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-primary-deep dark:bg-primary text-white dark:text-on-primary text-sm font-medium hover:opacity-95 transition-opacity inline-flex items-center gap-2 whitespace-nowrap"
            >
              {savedBanner ? <Check className="w-4 h-4" /> : null}
              <span>{savedBanner ? 'Check-in saved' : 'Save Check-In'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface transition-colors whitespace-nowrap"
            >
              Open full journal
            </button>
          </div>
        </form>

        {/* Right Column: Selected Day Summary & Quick Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-[Poppins] text-base font-semibold text-on-surface dark:text-on-night-surface">
                {selectedDateKey === todayKey ? 'Today’s Sanctuary Log' : `Log for ${selectedDateKey}`}
              </h3>
              <span className="text-xs text-on-surface-muted dark:text-on-night-container tabular-nums">
                {selectedDayStats.minutes} min breathed
              </span>
            </div>

            {selectedDayStats.dayCheckIns.length === 0 && selectedDayStats.dayJournals.length === 0 ? (
              <p className="text-sm text-on-surface-muted dark:text-on-night-container py-3">
                No check-ins or reflections recorded for this day yet.
              </p>
            ) : (
              <div className="divide-y divide-outline-variant dark:divide-white/10">
                {selectedDayStats.dayCheckIns.map((item) => {
                  const timeStr = new Intl.DateTimeFormat('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  }).format(new Date(item.timestamp));
                  return (
                    <div key={item.id} className="py-3 first:pt-1 last:pb-1 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-on-surface-muted dark:text-on-night-container">
                        <span className="font-semibold text-on-surface dark:text-on-night-surface capitalize">
                          {item.mood}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{timeStr}</span>
                      </div>
                      {item.note ? (
                        <p className="text-sm text-on-surface dark:text-on-night-surface leading-relaxed">
                          {item.note}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
                {selectedDayStats.dayJournals.map((entry) => (
                  <div key={entry.id} className="py-3 first:pt-1 last:pb-1 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-on-surface-muted dark:text-on-night-container">
                      <span>Journal</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{entry.mood}</span>
                    </div>
                    <p className="text-sm font-medium text-on-surface dark:text-on-night-surface">
                      {entry.title}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Gentle AI Reflection Card */}
          {onGenerateReflection ? (
            <div className="rounded-3xl bg-gradient-to-br from-primary-container/75 via-surface-container-lowest to-secondary-container/60 dark:from-night-container dark:via-night-surface dark:to-night-container border border-outline-variant dark:border-white/15 p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary-deep dark:text-primary" />
                  <h3 className="font-[Poppins] text-sm font-semibold text-on-surface dark:text-on-night-surface">
                    Gentle Companion Reflection
                  </h3>
                </div>
                {reflectionSource ? (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-surface-container-lowest/80 dark:bg-night-surface text-on-surface-muted dark:text-on-night-container border border-outline-variant dark:border-white/10">
                    {reflectionSource === 'gemini' ? 'Gemini AI' : 'Calm Engine'}
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-on-surface-muted dark:text-on-night-container leading-relaxed">
                {reflectionText ??
                  'Pause for a tailored 2-sentence reflection shaped around your recent check-ins, breath minutes, and journal notes.'}
              </p>
              <button
                type="button"
                onClick={handleRequestReflection}
                disabled={reflectionLoading}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-surface-container-lowest dark:bg-night-surface border border-outline-variant dark:border-white/15 text-xs font-medium text-on-surface dark:text-on-night-surface hover:bg-surface-container-low dark:hover:bg-night-container transition-colors disabled:opacity-60"
              >
                {reflectionLoading
                  ? 'Reflecting gently...'
                  : reflectionText
                    ? 'Refresh reflection'
                    : 'Generate today’s reflection'}
              </button>
            </div>
          ) : null}

          {/* Interactive Sanctuary Pathways */}
          <div className="rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 divide-y divide-outline-variant dark:divide-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => onNavigate('breathe')}
              className="w-full p-4 sm:p-5 flex items-center gap-4 text-left hover:bg-surface-container-low/70 dark:hover:bg-night-surface/50 transition-colors min-h-[68px]"
            >
              <div className="w-10 h-10 rounded-full bg-primary-container dark:bg-night-surface flex items-center justify-center text-primary-deep dark:text-primary shrink-0">
                <Wind className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-on-surface dark:text-on-night-surface">
                  Guided Breathing Studio
                </p>
                <p className="text-xs text-on-surface-muted dark:text-on-night-container truncate">
                  Box 4-4-4-4, Evening 4-7-8, or Coherent 5-5
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-on-surface-muted dark:text-on-night-container shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="w-full p-4 sm:p-5 flex items-center gap-4 text-left hover:bg-surface-container-low/70 dark:hover:bg-night-surface/50 transition-colors min-h-[68px]"
            >
              <div className="w-10 h-10 rounded-full bg-secondary-container dark:bg-night-surface flex items-center justify-center text-on-secondary-container dark:text-secondary shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-on-surface dark:text-on-night-surface">
                  Mindful Journal
                </p>
                <p className="text-xs text-on-surface-muted dark:text-on-night-container truncate">
                  Gentle daily prompts & private reflection log
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-on-surface-muted dark:text-on-night-container shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('rest')}
              className="w-full p-4 sm:p-5 flex items-center gap-4 text-left hover:bg-surface-container-low/70 dark:hover:bg-night-surface/50 transition-colors min-h-[68px]"
            >
              <div className="w-10 h-10 rounded-full bg-night-container/10 dark:bg-night-surface flex items-center justify-center text-on-surface dark:text-primary shrink-0">
                <Moon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-on-surface dark:text-on-night-surface">
                  Night Rest & Soundscapes
                </p>
                <p className="text-xs text-on-surface-muted dark:text-on-night-container truncate">
                  Rain, eucalyptus wind, singing bowl & body scan
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-on-surface-muted dark:text-on-night-container shrink-0" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
