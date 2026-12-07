export type ViewRoute = 'splash' | 'onboarding' | 'home' | 'breathe' | 'journal' | 'rest';

export type MoodId = 'calm' | 'grounded' | 'tender' | 'scattered' | 'heavy';

export type IntentionId = 'overthinking' | 'rest' | 'focus' | 'grounding';

export interface MoodOption {
  id: MoodId;
  label: string;
  description: string;
  guidance: string;
  accentBg: string;
  accentText: string;
}

export interface MoodCheckIn {
  id: string;
  mood: MoodId;
  note: string;
  timestamp: string;
  dateKey: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  promptUsed?: string;
  mood: MoodId;
  createdAt: string;
  dateKey: string;
}

export interface BreathingPattern {
  id: string;
  name: string;
  cadenceLabel: string;
  description: string;
  bestFor: string;
  phases: {
    inhale: number;
    holdTop: number;
    exhale: number;
    holdBottom: number;
  };
  defaultCycles: number;
}

export interface BreathSessionLog {
  id: string;
  patternId: string;
  patternName: string;
  minutes: number;
  cyclesCompleted: number;
  timestamp: string;
  dateKey: string;
}

export interface WindDownTask {
  id: string;
  label: string;
  detail: string;
  completed: boolean;
}

export interface UserPreferences {
  name: string;
  intention: IntentionId;
  dailyGoalMinutes: number;
  hasCompletedOnboarding: boolean;
  darkMode: boolean;
}
