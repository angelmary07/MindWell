import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

const PHASES = [
  { label: 'Inhale gently', seconds: 4, scale: 1.28 },
  { label: 'Hold softly', seconds: 4, scale: 1.28 },
  { label: 'Exhale slowly', seconds: 4, scale: 0.88 },
  { label: 'Rest empty', seconds: 4, scale: 0.88 },
];

export const InteractiveBreathPreview: React.FC = () => {
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PHASES[0].seconds);

  const active = PHASES[phaseIdx];

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((idx) => {
          const next = (idx + 1) % PHASES.length;
          setSecondsLeft(PHASES[next].seconds);
          return next;
        });
        return 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const handleReset = () => {
    setRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(PHASES[0].seconds);
  };

  return (
    <div className="rounded-3xl bg-surface-card border border-outline p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-primary-deep">Try it right here</p>
          <h3 className="font-[Poppins] text-lg font-semibold text-on-surface">
            Interactive Box Breathing (4-4-4-4)
          </h3>
        </div>
        <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-primary-container text-primary-deep">
          Live Preview
        </span>
      </div>

      <div className="py-6 flex flex-col items-center justify-center">
        <div className="relative w-48 h-48 flex items-center justify-center">
          <div
            className="absolute inset-4 rounded-full bg-gradient-to-br from-primary-container to-secondary-container transition-transform duration-1000 ease-in-out"
            style={{ transform: `scale(${running ? active.scale : 1})` }}
          />
          <div className="relative z-10 w-32 h-32 rounded-full bg-surface-card border border-outline shadow-sm flex flex-col items-center justify-center text-center px-3">
            <span className="font-mono text-2xl font-semibold text-on-surface">{secondsLeft}s</span>
            <span className="text-xs font-medium text-on-surface-muted mt-1">
              {running ? active.label : 'Ready'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-primary-deep text-white text-sm font-medium hover:opacity-95 transition-opacity inline-flex items-center gap-2"
        >
          {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{running ? 'Pause Rhythm' : 'Start 16s Cycle'}</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="min-h-[44px] px-4 py-2.5 rounded-xl border border-outline bg-surface text-sm font-medium text-on-surface hover:bg-surface-low transition-colors inline-flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
};
