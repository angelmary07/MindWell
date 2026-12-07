import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Moon, Sun } from 'lucide-react';
import { INTENTION_OPTIONS, LOCAL_IMAGES } from '../data/mindnestData';
import { IntentionId, UserPreferences } from '../types/mindnest';
import { MindNestLogo } from './MindNestLogo';
import { ResilientImage } from './ResilientImage';

interface OnboardingWelcomeProps {
  initialPrefs: UserPreferences;
  onComplete: (prefs: UserPreferences) => void;
  onBackToSplash: () => void;
  onToggleDarkMode: () => void;
}

const GOAL_MINUTES = [3, 5, 10, 15];

export const OnboardingWelcome: React.FC<OnboardingWelcomeProps> = ({
  initialPrefs,
  onComplete,
  onBackToSplash,
  onToggleDarkMode,
}) => {
  const [name, setName] = useState(initialPrefs.name);
  const [intention, setIntention] = useState<IntentionId>(initialPrefs.intention);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(initialPrefs.dailyGoalMinutes);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      ...initialPrefs,
      name: name.trim(),
      intention,
      dailyGoalMinutes,
      hasCompletedOnboarding: true,
    });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-surface via-surface to-primary-container/60 dark:from-night-surface dark:via-night-surface dark:to-night-container text-on-surface dark:text-on-night-surface transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 sm:py-10 min-h-screen flex flex-col justify-between">
        <header className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToSplash}
            className="min-h-[44px] px-3 -ml-3 rounded-xl inline-flex items-center gap-2 text-sm font-medium text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-container dark:bg-night-container flex items-center justify-center border border-outline-variant dark:border-white/15">
              <MindNestLogo className="w-5 h-5" />
            </div>
            <span className="font-[Poppins] text-sm font-semibold tracking-widest">MINDNEST</span>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={initialPrefs.darkMode ? 'Switch to daylight cream mode' : 'Switch to night sanctuary mode'}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-outline-variant dark:border-white/15 bg-surface-container-lowest/80 dark:bg-night-container flex items-center justify-center text-on-surface dark:text-on-night-surface hover:bg-surface-container-low dark:hover:bg-night-container/80 transition-colors"
          >
            {initialPrefs.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto py-8">
          <div className="lg:col-span-5 hidden lg:block">
            <div className="rounded-3xl overflow-hidden border border-outline-variant dark:border-white/15 bg-surface-container-lowest dark:bg-night-container shadow-sm">
              <div className="aspect-[4/3] relative">
                <ResilientImage
                  src={LOCAL_IMAGES.breathMeadow}
                  alt="Morning mist over wild sage and lavender meadow"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-xs font-medium opacity-85">Private by design</p>
                  <p className="font-[Poppins] text-lg font-medium mt-1 leading-snug">
                    Everything you write and feel stays safely on your device.
                  </p>
                </div>
              </div>
              <div className="p-6 space-y-2">
                <p className="text-sm font-semibold text-on-surface dark:text-on-night-surface">
                  No pressure, no noisy alerts
                </p>
                <p className="text-sm text-on-surface-muted dark:text-on-night-container leading-relaxed">
                  MindNest adapts its suggested breath cadences and reflection prompts around what feels helpful today.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-7">
            <div className="space-y-2">
              <p className="text-xs font-medium text-primary-deep dark:text-primary tracking-wide">
                Welcome to your sanctuary
              </p>
              <h1 className="font-[Poppins] text-2xl sm:text-3xl font-semibold text-on-surface dark:text-on-night-surface text-balance">
                Shape a space that meets you where you are.
              </h1>
            </div>

            {/* Name input */}
            <div className="space-y-2">
              <label
                htmlFor="mindnest-name"
                className="block text-sm font-medium text-on-surface dark:text-on-night-surface"
              >
                What should we call you? <span className="text-on-surface-muted dark:text-on-night-container font-normal">(optional)</span>
              </label>
              <input
                id="mindnest-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Maya"
                maxLength={32}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/15 text-on-surface dark:text-on-night-surface placeholder:text-on-surface-muted/60 dark:placeholder:text-on-night-container/50 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Intention selection */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-on-surface dark:text-on-night-surface">
                What brings you to MindNest right now?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INTENTION_OPTIONS.map((opt) => {
                  const selected = intention === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setIntention(opt.id)}
                      className={`text-left p-4 rounded-2xl border transition-all duration-150 min-h-[88px] flex flex-col justify-between ${
                        selected
                          ? 'bg-primary-container dark:bg-night-container border-primary-deep dark:border-primary shadow-sm'
                          : 'bg-surface-container-lowest dark:bg-night-container/50 border-outline-variant dark:border-white/10 hover:bg-surface-container-low dark:hover:bg-night-container/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="text-sm font-semibold text-on-surface dark:text-on-night-surface">
                          {opt.title}
                        </span>
                        {selected ? (
                          <span className="w-5 h-5 rounded-full bg-primary-deep dark:bg-primary text-white dark:text-on-primary flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-on-surface-muted dark:text-on-night-container mt-1.5 leading-relaxed">
                        {opt.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Daily gentle goal */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-on-surface dark:text-on-night-surface">
                Daily gentle pause goal
              </p>
              <div className="grid grid-cols-4 gap-2.5">
                {GOAL_MINUTES.map((mins) => {
                  const active = dailyGoalMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDailyGoalMinutes(mins)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-medium tabular-nums border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-secondary-container dark:bg-primary text-on-secondary-container dark:text-on-primary border-secondary dark:border-primary'
                          : 'bg-surface-container-lowest dark:bg-night-container/60 text-on-surface-muted dark:text-on-night-container border-outline-variant dark:border-white/10 hover:text-on-surface dark:hover:text-on-night-surface'
                      }`}
                    >
                      {mins} min
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="submit"
                className="min-h-[48px] px-7 py-3 rounded-2xl bg-primary-deep dark:bg-primary text-white dark:text-on-primary text-sm font-medium hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
              >
                <span>Enter My Sanctuary</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onComplete({
                    ...initialPrefs,
                    hasCompletedOnboarding: true,
                  })
                }
                className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface transition-colors whitespace-nowrap"
              >
                Skip for now
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};
