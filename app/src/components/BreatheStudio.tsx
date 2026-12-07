import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { BREATHING_PATTERNS, LOCAL_IMAGES } from '../data/mindnestData';
import { BreathingPattern } from '../types/mindnest';
import { soundEngine } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';

interface BreatheStudioProps {
  patterns?: BreathingPattern[];
  onLogSession: (pattern: BreathingPattern, minutes: number, cyclesCompleted: number) => void;
}

type BreathPhaseKey = 'inhale' | 'holdTop' | 'exhale' | 'holdBottom';

interface PhaseStep {
  key: BreathPhaseKey;
  label: string;
  seconds: number;
  targetScale: number;
}

export const BreatheStudio: React.FC<BreatheStudioProps> = ({ patterns, onLogSession }) => {
  const activePatterns = patterns && patterns.length > 0 ? patterns : BREATHING_PATTERNS;
  const [selectedPatternId, setSelectedPatternId] = useState<string>(activePatterns[0].id);
  const [targetCycles, setTargetCycles] = useState<number>(activePatterns[0].defaultCycles);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [audioChime, setAudioChime] = useState<boolean>(true);
  const [completedMessage, setCompletedMessage] = useState<string | null>(null);

  const pattern = useMemo(
    () => activePatterns.find((p) => p.id === selectedPatternId) ?? activePatterns[0],
    [activePatterns, selectedPatternId]
  );

  const phaseSteps: PhaseStep[] = useMemo(() => {
    const steps: PhaseStep[] = [
      { key: 'inhale', label: 'Inhale gently', seconds: pattern.phases.inhale, targetScale: 1.32 },
    ];
    if (pattern.phases.holdTop > 0) {
      steps.push({
        key: 'holdTop',
        label: 'Hold softly',
        seconds: pattern.phases.holdTop,
        targetScale: 1.32,
      });
    }
    steps.push({
      key: 'exhale',
      label: 'Exhale slowly',
      seconds: pattern.phases.exhale,
      targetScale: 0.84,
    });
    if (pattern.phases.holdBottom > 0) {
      steps.push({
        key: 'holdBottom',
        label: 'Rest empty',
        seconds: pattern.phases.holdBottom,
        targetScale: 0.84,
      });
    }
    return steps;
  }, [pattern]);

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(phaseSteps[0].seconds);
  const [currentCycle, setCurrentCycle] = useState<number>(1);
  const elapsedSecondsRef = useRef<number>(0);

  const activeStep = phaseSteps[stepIndex] ?? phaseSteps[0];

  const resetSession = (newPattern?: BreathingPattern) => {
    const p = newPattern ?? pattern;
    setIsRunning(false);
    setStepIndex(0);
    setSecondsLeft(p.phases.inhale);
    setCurrentCycle(1);
    elapsedSecondsRef.current = 0;
  };

  const handleSelectPattern = (p: BreathingPattern) => {
    setSelectedPatternId(p.id);
    setTargetCycles(p.defaultCycles);
    setCompletedMessage(null);
    resetSession(p);
  };

  const finishAndLog = (cyclesDone: number) => {
    setIsRunning(false);
    const loggedMinutes = Math.max(1, Math.round(elapsedSecondsRef.current / 60));
    onLogSession(pattern, loggedMinutes, cyclesDone);
    if (audioChime) {
      soundEngine.playBreathChime('complete');
    }
    setCompletedMessage(
      `Logged ${loggedMinutes} mindful ${loggedMinutes === 1 ? 'minute' : 'minutes'} (${cyclesDone} ${cyclesDone === 1 ? 'cycle' : 'cycles'} of ${pattern.name}).`
    );
    resetSession(pattern);
  };

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      elapsedSecondsRef.current += 1;
      setSecondsLeft((prev) => {
        if (prev > 1) {
          return prev - 1;
        }

        // Advance to next phase
        const nextIdx = stepIndex + 1;
        if (nextIdx < phaseSteps.length) {
          const nextStep = phaseSteps[nextIdx];
          setStepIndex(nextIdx);
          if (audioChime) {
            soundEngine.playBreathChime(
              nextStep.key === 'inhale'
                ? 'inhale'
                : nextStep.key === 'exhale'
                ? 'exhale'
                : 'hold'
            );
          }
          return nextStep.seconds;
        }

        // Completed one full breath cycle
        if (currentCycle >= targetCycles) {
          setTimeout(() => finishAndLog(targetCycles), 0);
          return 0;
        }

        setCurrentCycle((c) => c + 1);
        setStepIndex(0);
        if (audioChime) {
          soundEngine.playBreathChime('inhale');
        }
        return phaseSteps[0].seconds;
      });
    }, 1000);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, stepIndex, phaseSteps, currentCycle, targetCycles, audioChime]);

  const toggleRunning = () => {
    setCompletedMessage(null);
    if (!isRunning && elapsedSecondsRef.current === 0 && audioChime) {
      soundEngine.playBreathChime('inhale');
    }
    setIsRunning((prev) => !prev);
  };

  const orbScale = isRunning ? activeStep.targetScale : 1;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-[Poppins] text-2xl sm:text-3xl font-semibold text-on-surface dark:text-on-night-surface">
            Guided Breathing Studio
          </h1>
          <p className="text-sm text-on-surface-muted dark:text-on-night-container max-w-xl">
            Follow the botanical orb as it expands and settles. Gentle chime cues are optional.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAudioChime((v) => !v)}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-outline-variant dark:border-white/15 bg-surface-container-lowest dark:bg-night-container text-sm font-medium text-on-surface dark:text-on-night-surface inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          {audioChime ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span>{audioChime ? 'Chimes on' : 'Chimes muted'}</span>
        </button>
      </div>

      {completedMessage ? (
        <div className="rounded-2xl bg-secondary-container dark:bg-night-container border border-secondary dark:border-primary/40 px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm font-medium text-on-secondary-container dark:text-on-night-surface">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{completedMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setCompletedMessage(null)}
            className="text-xs font-medium text-on-secondary-container/80 dark:text-on-night-container hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive Breathing Orb Stage */}
        <div className="lg:col-span-7 rounded-3xl bg-gradient-to-b from-surface-container-lowest via-surface-container-low/50 to-primary-container/60 dark:from-night-container dark:via-night-surface dark:to-night-container border border-outline-variant dark:border-white/10 p-6 sm:p-10 flex flex-col items-center justify-between min-h-[460px] gap-8">
          <div className="w-full flex items-center justify-between text-xs font-medium text-on-surface-muted dark:text-on-night-container">
            <span>{pattern.name}</span>
            <span className="tabular-nums">
              Cycle {currentCycle} of {targetCycles}
            </span>
          </div>

          {/* Breathing Orb */}
          <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72">
            <div
              className="absolute inset-4 rounded-full bg-primary/25 dark:bg-primary/20 blur-xl"
              style={{
                transform: `scale(${orbScale})`,
                transition: `transform ${activeStep.seconds}s cubic-bezier(0.37, 0, 0.63, 1)`,
              }}
            />
            <div
              className="w-44 h-44 sm:w-48 sm:h-48 rounded-full bg-gradient-to-br from-primary-container via-surface-container-lowest to-secondary-container dark:from-night-container dark:via-primary/30 dark:to-night-surface border-2 border-primary/60 dark:border-primary/70 shadow-lg flex flex-col items-center justify-center text-center p-4"
              style={{
                transform: `scale(${orbScale})`,
                transition: `transform ${activeStep.seconds}s cubic-bezier(0.37, 0, 0.63, 1)`,
              }}
            >
              <span className="font-[Poppins] text-base sm:text-lg font-semibold text-on-surface dark:text-on-night-surface">
                {isRunning ? activeStep.label : 'Ready'}
              </span>
              <span className="font-mono text-3xl font-medium text-primary-deep dark:text-primary tabular-nums mt-1">
                {isRunning ? `${secondsLeft}s` : pattern.cadenceLabel}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="w-full flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={toggleRunning}
              className="min-h-[48px] px-7 py-3 rounded-2xl bg-primary-deep dark:bg-primary text-white dark:text-on-primary text-sm font-medium inline-flex items-center gap-2 shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause' : elapsedSecondsRef.current > 0 ? 'Resume' : 'Start Session'}</span>
            </button>

            <button
              type="button"
              onClick={() => resetSession()}
              className="min-h-[48px] px-4 py-3 rounded-2xl border border-outline-variant dark:border-white/15 bg-surface-container-lowest dark:bg-night-container text-on-surface dark:text-on-night-surface text-sm font-medium inline-flex items-center gap-2 hover:bg-surface-container-low dark:hover:bg-night-surface transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>

            {elapsedSecondsRef.current >= 10 ? (
              <button
                type="button"
                onClick={() => finishAndLog(currentCycle)}
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-secondary-container dark:bg-night-surface border border-secondary dark:border-white/15 text-on-secondary-container dark:text-on-night-surface text-sm font-medium whitespace-nowrap"
              >
                Finish & Log
              </button>
            ) : null}
          </div>
        </div>

        {/* Right: Pattern Selector & Cycle Count */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[Poppins] text-base font-semibold text-on-surface dark:text-on-night-surface">
                Choose a cadence
              </h2>
              <div className="flex items-center gap-1.5">
                {[3, 4, 6, 8].map((cycles) => (
                  <button
                    key={cycles}
                    type="button"
                    onClick={() => setTargetCycles(cycles)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                      targetCycles === cycles
                        ? 'bg-primary-deep dark:bg-primary text-white dark:text-on-primary'
                        : 'bg-surface-container-low dark:bg-night-surface text-on-surface-muted dark:text-on-night-container'
                    }`}
                  >
                    {cycles}x
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {activePatterns.map((item) => {
                const selected = item.id === selectedPatternId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPattern(item)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 space-y-1.5 ${
                      selected
                        ? 'bg-primary-container/80 dark:bg-night-surface border-primary-deep dark:border-primary'
                        : 'bg-surface-container-low/40 dark:bg-night-surface/40 border-outline-variant dark:border-white/10 hover:bg-surface-container-low dark:hover:bg-night-surface/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-on-surface dark:text-on-night-surface">
                        {item.name}
                      </span>
                      <span className="text-xs font-mono text-primary-deep dark:text-primary tabular-nums">
                        {item.cadenceLabel}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-muted dark:text-on-night-container leading-relaxed">
                      {item.description}
                    </p>
                    <p className="text-[11px] font-medium text-on-surface/75 dark:text-on-night-container/80">
                      Best for: {item.bestFor}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-outline-variant dark:border-white/15 relative min-h-[140px]">
            <ResilientImage
              src={LOCAL_IMAGES.breathMeadow}
              alt="Dawn mist over sage meadow"
              className="w-full h-full object-cover absolute inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            <div className="relative z-10 p-5 h-full flex flex-col justify-end text-white">
              <p className="text-xs opacity-85">Why slow exhales work</p>
              <p className="text-sm font-medium mt-0.5 leading-snug">
                Extending your exhale signals your vagus nerve to soften heart rate and shoulder tension.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
