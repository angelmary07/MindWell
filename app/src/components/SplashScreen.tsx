import React from 'react';
import { ArrowRight, Moon, Sun, Wind } from 'lucide-react';
import {
  LOCAL_IMAGES,
  SPLASH_BOTANICAL_STITCH_URL,
  SPLASH_HERO_STITCH_URL,
} from '../data/mindnestData';
import { MindNestLogo } from './MindNestLogo';
import { ResilientImage } from './ResilientImage';

interface SplashScreenProps {
  onContinue: () => void;
  onQuickBreathe: () => void;
  hasOnboarded: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onContinue,
  onQuickBreathe,
  hasOnboarded,
  darkMode,
  onToggleDarkMode,
}) => {
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-surface via-surface to-primary-container dark:from-night-surface dark:via-night-surface dark:to-night-container text-on-surface dark:text-on-night-surface transition-colors duration-300">
      {/* Mobile / Portrait Layout: Faithful reproduction of design/01_Splash_Screen.html */}
      <div className="lg:hidden min-h-screen w-full max-w-[393px] mx-auto flex flex-col items-center justify-between px-5 py-12 relative overflow-hidden">
        <div className="w-full flex items-center justify-between">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to daylight cream mode' : 'Switch to night sanctuary mode'}
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="min-h-[44px] px-3 -mr-3 inline-flex items-center gap-1.5 text-[12px] leading-4 font-medium tracking-[0.3px] text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg whitespace-nowrap shrink-0"
          >
            <span>Continue</span>
          </button>
        </div>

        <div className="flex flex-col items-center text-center gap-4 my-auto w-full">
          <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden bg-surface-container-lowest dark:bg-night-container shadow-md border border-outline-variant dark:border-white/10 relative">
            <ResilientImage
              src={SPLASH_HERO_STITCH_URL}
              fallbackSrc={LOCAL_IMAGES.sanctuaryHero}
              alt="Morning sunlight on eucalyptus and lavender"
              className="w-full h-full object-cover"
              fallbackLabel="Morning Sanctuary"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface/70 via-transparent to-transparent dark:from-night-surface/80" />
            <div className="w-20 h-20 rounded-full bg-surface-container-lowest dark:bg-night-container p-1.5 shadow-md border border-outline-variant dark:border-white/15 absolute bottom-3 left-1/2 -translate-x-1/2 overflow-hidden">
              <ResilientImage
                src={SPLASH_BOTANICAL_STITCH_URL}
                fallbackSrc={LOCAL_IMAGES.botanicalEmblem}
                alt="MindNest botanical nest illustration"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 mt-1">
            <div className="w-14 h-14 rounded-xl bg-primary-container dark:bg-night-container flex items-center justify-center shadow-sm border border-outline-variant dark:border-white/15 text-on-surface dark:text-on-night-surface">
              <MindNestLogo className="w-9 h-9" />
            </div>
            <h1 className="font-[Poppins] text-[28px] leading-[36px] font-semibold tracking-widest text-on-surface dark:text-on-night-surface mt-1">
              MINDNEST
            </h1>
            <p className="text-[15px] leading-[23px] tracking-[0.1px] text-on-surface-muted dark:text-on-night-container max-w-[260px] text-pretty">
              Your mind deserves a little space.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2" aria-label="MindNest ready">
            <span className="w-2.5 h-2.5 rounded-full bg-primary dot-pulse-1" />
            <span className="w-2.5 h-2.5 rounded-full bg-secondary dot-pulse-2" />
            <span className="w-2.5 h-2.5 rounded-full bg-primary dot-pulse-3" />
          </div>
          <span className="text-[12px] leading-4 font-medium tracking-[0.3px] text-on-surface-muted dark:text-on-night-container">
            A Smart Wellbeing Companion
          </span>
        </div>
      </div>

      {/* Desktop Layout: Full-viewport sanctuary welcome preserving the exact Stitch frame on the left */}
      <div className="hidden lg:flex min-h-screen w-full max-w-6xl mx-auto px-10 py-10 flex-col justify-between">
        <header className="flex items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-container dark:bg-night-container flex items-center justify-center border border-outline-variant dark:border-white/15 text-on-surface dark:text-on-night-surface">
              <MindNestLogo className="w-6 h-6" />
            </div>
            <span className="font-[Poppins] text-lg font-semibold tracking-widest text-on-surface dark:text-on-night-surface whitespace-nowrap">
              MINDNEST
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-outline-variant dark:border-white/15 bg-surface-container-lowest/80 dark:bg-night-container/80 text-sm font-medium text-on-surface dark:text-on-night-surface hover:bg-surface-container-low dark:hover:bg-night-container transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{darkMode ? 'Day Cream' : 'Night Sanctuary'}</span>
            </button>
            <button
              type="button"
              onClick={onContinue}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-primary-deep dark:bg-primary text-white dark:text-on-primary text-sm font-medium hover:opacity-95 transition-opacity inline-flex items-center gap-2 whitespace-nowrap shrink-0 shadow-sm"
            >
              <span>{hasOnboarded ? 'Enter Sanctuary' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="grid grid-cols-12 gap-12 items-center my-auto py-8">
          {/* Left: Faithful Stitch Splash Showcase Frame */}
          <div className="col-span-5 flex justify-center">
            <div className="w-full max-w-[393px] rounded-[28px] bg-gradient-to-b from-surface via-surface to-primary-container dark:from-night-surface dark:via-night-container/60 dark:to-night-container border border-outline-variant dark:border-white/15 shadow-lg px-6 py-9 flex flex-col items-center text-center gap-5">
              <div className="w-full flex justify-end">
                <button
                  type="button"
                  onClick={onContinue}
                  className="text-[12px] font-medium tracking-[0.3px] text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface transition-colors"
                >
                  Continue
                </button>
              </div>

              <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden bg-surface-container-lowest dark:bg-night-container shadow-md border border-outline-variant dark:border-white/15 relative">
                <ResilientImage
                  src={SPLASH_HERO_STITCH_URL}
                  fallbackSrc={LOCAL_IMAGES.sanctuaryHero}
                  alt="Morning sunlight on eucalyptus and lavender"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface/70 via-transparent to-transparent dark:from-night-surface/75" />
                <div className="w-20 h-20 rounded-full bg-surface-container-lowest dark:bg-night-container p-1.5 shadow-md border border-outline-variant dark:border-white/15 absolute bottom-3 left-1/2 -translate-x-1/2 overflow-hidden">
                  <ResilientImage
                    src={SPLASH_BOTANICAL_STITCH_URL}
                    fallbackSrc={LOCAL_IMAGES.botanicalEmblem}
                    alt="MindNest botanical nest illustration"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
              </div>

              <div className="flex flex-col items-center gap-2">
                <div className="w-14 h-14 rounded-xl bg-primary-container dark:bg-night-container flex items-center justify-center shadow-sm border border-outline-variant dark:border-white/15 text-on-surface dark:text-on-night-surface">
                  <MindNestLogo className="w-9 h-9" />
                </div>
                <h2 className="font-[Poppins] text-[28px] leading-[36px] font-semibold tracking-widest text-on-surface dark:text-on-night-surface mt-1">
                  MINDNEST
                </h2>
                <p className="text-[15px] leading-[23px] text-on-surface-muted dark:text-on-night-container max-w-[260px]">
                  Your mind deserves a little space.
                </p>
              </div>

              <div className="flex flex-col items-center gap-2.5 pt-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary dot-pulse-1" />
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary dot-pulse-2" />
                  <span className="w-2.5 h-2.5 rounded-full bg-primary dot-pulse-3" />
                </div>
                <span className="text-[12px] font-medium tracking-[0.3px] text-on-surface-muted dark:text-on-night-container">
                  A Smart Wellbeing Companion
                </span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Sanctuary Invitation */}
          <div className="col-span-7 flex flex-col items-start gap-8 pl-4">
            <div className="space-y-4 max-w-xl">
              <p className="text-sm font-medium text-primary-deep dark:text-primary tracking-wide">
                A Smart Wellbeing Companion
              </p>
              <h1 className="font-[Poppins] text-4xl xl:text-[44px] leading-[1.18] font-semibold text-on-surface dark:text-on-night-surface text-balance">
                A quiet place to check in, breathe slowly, and set down the day.
              </h1>
              <p className="text-base leading-relaxed text-on-surface-muted dark:text-on-night-container max-w-lg">
                Designed around gentle rhythms rather than noisy streaks. Track how you feel, pace your breath with tactile botanical motion, write private reflections, and unwind into evening soundscapes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onContinue}
                className="min-h-[48px] px-7 py-3 rounded-2xl bg-primary-deep dark:bg-primary text-white dark:text-on-primary text-sm font-medium hover:opacity-95 transition-all inline-flex items-center gap-2.5 shadow-sm whitespace-nowrap shrink-0"
              >
                <span>{hasOnboarded ? 'Open Today’s Sanctuary' : 'Begin Personal Setup'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onQuickBreathe}
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/15 text-on-surface dark:text-on-night-surface text-sm font-medium hover:bg-secondary-container/70 dark:hover:bg-night-container/80 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Wind className="w-4 h-4" />
                <span>Start 1-Minute Breath</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-outline-variant dark:border-white/10 w-full max-w-xl">
              <div>
                <p className="text-sm font-semibold text-on-surface dark:text-on-night-surface">Check-In</p>
                <p className="text-xs text-on-surface-muted dark:text-on-night-container mt-1 leading-relaxed">
                  Five gentle mood states with immediate grounding suggestions.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-on-surface dark:text-on-night-surface">Breathe</p>
                <p className="text-xs text-on-surface-muted dark:text-on-night-container mt-1 leading-relaxed">
                  Box, 4-7-8, and coherent cadences with soft audio chimes.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-on-surface dark:text-on-night-surface">Rest</p>
                <p className="text-xs text-on-surface-muted dark:text-on-night-container mt-1 leading-relaxed">
                  Synthesized rain, eucalyptus wind, and sleep timer mix.
                </p>
              </div>
            </div>
          </div>
        </main>

        <footer className="flex items-center justify-between text-xs text-on-surface-muted dark:text-on-night-container border-t border-outline-variant/70 dark:border-white/10 pt-5">
          <span>MindNest Sanctuary · Private & Local-First</span>
          <span>Warm Cream & Night Plum Themes</span>
        </footer>
      </div>
    </div>
  );
};
