import React, { useEffect, useState } from 'react';
import { Check, ChevronRight, Pause, Play, RotateCcw, Timer, Volume2 } from 'lucide-react';
import { BODY_SCAN_STEPS, LOCAL_IMAGES } from '../data/mindnestData';
import { WindDownTask } from '../types/mindnest';
import { soundEngine, SoundLayerId } from '../utils/soundEngine';
import { ResilientImage } from './ResilientImage';

interface RestSanctuaryProps {
  windDownTasks: WindDownTask[];
  onToggleTask: (id: string) => void;
  onResetTasks: () => void;
}

const SOUND_LAYERS: { id: SoundLayerId; name: string; subtitle: string }[] = [
  { id: 'rain', name: 'Soft Rain', subtitle: 'Steady filtered rainfall on leaves' },
  { id: 'wind', name: 'Eucalyptus Wind', subtitle: 'Slow shifting evening breeze' },
  { id: 'bowl', name: 'Singing Bowl', subtitle: 'Warm 174Hz harmonic resonance' },
  { id: 'brook', name: 'Quiet Brook', subtitle: 'Gentle stream over smooth stones' },
];

const TIMER_PRESETS = [0, 10, 20, 30];

export const RestSanctuary: React.FC<RestSanctuaryProps> = ({
  windDownTasks,
  onToggleTask,
  onResetTasks,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volumes, setVolumes] = useState<Record<SoundLayerId, number>>({
    rain: 0.65,
    wind: 0.35,
    bowl: 0.25,
    brook: 0,
  });
  const [timerMinutes, setTimerMinutes] = useState<number>(20);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(20 * 60);
  const [activeScanIndex, setActiveScanIndex] = useState<number>(0);

  useEffect(() => {
    soundEngine.setLayers(volumes, isPlaying);
  }, [volumes, isPlaying]);

  useEffect(() => {
    return () => {
      soundEngine.stopAll();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || timerMinutes === 0) return;

    const interval = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsPlaying(false);
          return timerMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isPlaying, timerMinutes]);

  const handleSelectTimer = (mins: number) => {
    setTimerMinutes(mins);
    setSecondsRemaining(mins * 60);
  };

  const handleVolumeChange = (id: SoundLayerId, value: number) => {
    setVolumes((prev) => ({ ...prev, [id]: value }));
  };

  const formatCountdown = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const completedCount = windDownTasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-8">
      {/* Twilight Hero Banner */}
      <section className="rounded-3xl overflow-hidden border border-outline-variant dark:border-white/15 relative min-h-[220px] flex items-end">
        <ResilientImage
          src={LOCAL_IMAGES.eveningMoon}
          alt="Moonlight over calm misty lavender hills"
          className="w-full h-full object-cover absolute inset-0"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#221439]/90 via-[#221439]/55 to-black/20" />
        <div className="relative z-10 p-6 sm:p-8 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-on-night-surface">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-medium text-on-night-container">
              Night Sanctuary · Sound & Body Scan
            </p>
            <h1 className="font-[Poppins] text-2xl sm:text-3xl font-semibold text-white">
              Unwind the nervous system before sleep
            </h1>
            <p className="text-sm text-on-night-container leading-relaxed">
              Layer gentle ambient textures synthesized in real time, set a sleep timer, and release the day step by step.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="min-h-[48px] px-6 py-3 rounded-2xl bg-primary text-on-primary text-sm font-semibold inline-flex items-center gap-2 hover:opacity-95 transition-opacity shrink-0 whitespace-nowrap shadow-sm"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause Soundscape' : 'Play Soundscape'}</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Ambient Soundscape Mixer */}
        <section className="lg:col-span-7 rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 p-6 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Volume2 className="w-5 h-5 text-primary-deep dark:text-primary" />
              <h2 className="font-[Poppins] text-lg font-semibold text-on-surface dark:text-on-night-surface">
                Ambient Mixer
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-on-surface-muted dark:text-on-night-container" />
              <div className="flex items-center gap-1 bg-surface-container-low dark:bg-night-surface p-1 rounded-xl">
                {TIMER_PRESETS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handleSelectTimer(mins)}
                    className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                      timerMinutes === mins
                        ? 'bg-primary-deep dark:bg-primary text-white dark:text-on-primary'
                        : 'text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface'
                    }`}
                  >
                    {mins === 0 ? 'Continuous' : `${mins}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {timerMinutes > 0 ? (
            <div className="flex items-center justify-between rounded-2xl bg-surface-container-low/70 dark:bg-night-surface/60 px-4 py-3 text-xs">
              <span className="text-on-surface-muted dark:text-on-night-container">
                {isPlaying ? 'Sleep timer counting down' : 'Sleep timer ready'}
              </span>
              <span className="font-mono font-medium text-on-surface dark:text-on-night-surface tabular-nums">
                {formatCountdown(secondsRemaining)}
              </span>
            </div>
          ) : null}

          <div className="space-y-4">
            {SOUND_LAYERS.map((layer) => {
              const value = volumes[layer.id];
              const pct = Math.round(value * 100);
              return (
                <div
                  key={layer.id}
                  className="rounded-2xl bg-surface-container-low/50 dark:bg-night-surface/50 border border-outline-variant/80 dark:border-white/10 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-on-surface dark:text-on-night-surface">
                        {layer.name}
                      </p>
                      <p className="text-xs text-on-surface-muted dark:text-on-night-container">
                        {layer.subtitle}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-medium text-on-surface-muted dark:text-on-night-container tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={value}
                    aria-label={`${layer.name} volume`}
                    onChange={(e) => handleVolumeChange(layer.id, parseFloat(e.target.value))}
                    className="w-full accent-[#675780] dark:accent-[#B8A5D3] cursor-pointer h-2 rounded-lg"
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Evening Wind-Down & Body Scan */}
        <div className="lg:col-span-5 space-y-6">
          {/* Wind-Down Ritual Checklist */}
          <section className="rounded-3xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/10 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-[Poppins] text-base font-semibold text-on-surface dark:text-on-night-surface">
                  Evening Wind-Down
                </h2>
                <p className="text-xs text-on-surface-muted dark:text-on-night-container tabular-nums">
                  {completedCount} of {windDownTasks.length} complete
                </p>
              </div>
              <button
                type="button"
                onClick={onResetTasks}
                aria-label="Reset evening checklist"
                className="min-h-[38px] px-3 rounded-xl text-xs font-medium text-on-surface-muted dark:text-on-night-container hover:text-on-surface dark:hover:text-on-night-surface inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="divide-y divide-outline-variant dark:divide-white/10">
              {windDownTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="w-full py-3.5 first:pt-1 last:pb-1 flex items-start gap-3.5 text-left min-h-[56px]"
                >
                  <span
                    className={`w-6 h-6 mt-0.5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                      task.completed
                        ? 'bg-secondary dark:bg-primary border-secondary dark:border-primary text-on-secondary dark:text-on-primary'
                        : 'border-outline dark:border-white/25 bg-transparent'
                    }`}
                  >
                    {task.completed ? <Check className="w-3.5 h-3.5" /> : null}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium transition-colors ${
                        task.completed
                          ? 'line-through text-on-surface-muted dark:text-on-night-container/60'
                          : 'text-on-surface dark:text-on-night-surface'
                      }`}
                    >
                      {task.label}
                    </p>
                    <p className="text-xs text-on-surface-muted dark:text-on-night-container mt-0.5">
                      {task.detail}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Guided Body Scan Reader */}
          <section className="rounded-3xl bg-night-surface text-on-night-surface border border-white/10 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[Poppins] text-base font-semibold">4-Minute Body Scan</h2>
              <span className="text-xs text-on-night-container tabular-nums">
                Step {activeScanIndex + 1} / {BODY_SCAN_STEPS.length}
              </span>
            </div>

            <div className="space-y-2 min-h-[112px]">
              <div className="flex items-center justify-between text-xs text-primary">
                <span>{BODY_SCAN_STEPS[activeScanIndex].title}</span>
                <span>{BODY_SCAN_STEPS[activeScanIndex].durationLabel}</span>
              </div>
              <p className="text-sm leading-relaxed text-on-night-container">
                {BODY_SCAN_STEPS[activeScanIndex].instruction}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                {BODY_SCAN_STEPS.map((step, idx) => (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => setActiveScanIndex(idx)}
                    aria-label={`Go to ${step.title}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeScanIndex ? 'w-6 bg-primary' : 'w-2 bg-white/25 hover:bg-white/45'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setActiveScanIndex((i) => (i + 1) % BODY_SCAN_STEPS.length)
                }
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-night-container text-xs font-medium text-on-night-container hover:text-white inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>{activeScanIndex === BODY_SCAN_STEPS.length - 1 ? 'Start over' : 'Next step'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
