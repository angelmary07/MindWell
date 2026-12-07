import {
  BreathingPattern,
  BreathSessionLog,
  IntentionId,
  JournalEntry,
  MoodCheckIn,
  MoodOption,
  WindDownTask,
} from '../types/mindnest';

export const SPLASH_HERO_STITCH_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDbKEQQpcNeN7y8eCJJy0OOQBY_TgvxMWsvEO7CJIRYLoPZLtl3ZMCvBjgOTOporPFkw2jpW0_yF8CYkoORBDx69b0s6Y33TIx5b_Qi1cHXQHlyzNFCGFUhqfgNRLBgLU99XNlf3uJoFdME99Mq3LN90U5K6CBlmWzf6yhFwnAdGT7ieLLAFEHMwlH9FkKsXk1QmwETd4dGl5pPSVUsqc3zhxrg8vsWDGQd1udfSqZ3fmGpMzujQacxHwyHbVMqiw';

export const SPLASH_BOTANICAL_STITCH_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrC2rJOF-1kymOgHfh0dT3L7cPE7Y91zoe7p5SHIJrW53jdCStNVKScQn2U0ok89ZUFBDtOAAdRUFt2owvcMuh4VWRrw-VSa278npVuLbUczC-bYelWalTFXOV9ZayLPMa1dXHDcVmwWbn0z_WXkcEigLci6WUgIF3TkNyz49ktOc2czuvWa3K7B6H_gnatPe_kJY5m9h8KYR5TXDoW-pd-Z0hIptZqJy140A0QJ29wE2prW8UuiCSNWCfuJfGHX0N01nSS2';

export const LOCAL_IMAGES = {
  sanctuaryHero: '/src/assets/images/sanctuary_morning_eucalyptus_1796206557705.jpg',
  botanicalEmblem: '/src/assets/images/botanical_nest_emblem_1796206558397.jpg',
  eveningMoon: '/src/assets/images/evening_moon_lavender_1796206559596.jpg',
  breathMeadow: '/src/assets/images/breath_meadow_mist_1796206559787.jpg',
};

export const INTENTION_OPTIONS: {
  id: IntentionId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'overthinking',
    title: 'Quiet Overthinking',
    subtitle: 'Slow racing thoughts with rhythmic breathing and short mental resets.',
  },
  {
    id: 'rest',
    title: 'Deepen Rest',
    subtitle: 'Unwind gently in the evening with ambient soundscapes and body scans.',
  },
  {
    id: 'focus',
    title: 'Gentle Focus',
    subtitle: 'Anchor your attention without pressure through calm clarity check-ins.',
  },
  {
    id: 'grounding',
    title: 'Emotional Grounding',
    subtitle: 'Name what you feel in a private space free from noise or judgment.',
  },
];

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'calm',
    label: 'Calm',
    description: 'Steady breath, unhurried mind',
    guidance: 'Protect this spaciousness. A 3-minute coherent breath or brief gratitude note can help anchor it.',
    accentBg: 'bg-secondary-container dark:bg-night-container',
    accentText: 'text-on-secondary-container dark:text-on-night-container',
  },
  {
    id: 'grounded',
    label: 'Grounded',
    description: 'Present, clear, and capable',
    guidance: 'Notice what is supporting you right now—carrying one quiet intention into the next hour is enough.',
    accentBg: 'bg-primary-container dark:bg-night-container',
    accentText: 'text-on-primary-container dark:text-on-night-container',
  },
  {
    id: 'tender',
    label: 'Tender',
    description: 'Sensitive, needing softness',
    guidance: 'Move slowly today. Soften your shoulders, unclench your jaw, and give yourself permission to do less.',
    accentBg: 'bg-surface-container-low dark:bg-night-container',
    accentText: 'text-on-surface dark:text-on-night-container',
  },
  {
    id: 'scattered',
    label: 'Scattered',
    description: 'Busy thoughts, pulled thin',
    guidance: 'Try 4 cycles of Box Breathing (4-4-4-4) to gather your attention back into one steady rhythm.',
    accentBg: 'bg-primary-container dark:bg-night-container',
    accentText: 'text-on-primary-container dark:text-on-night-container',
  },
  {
    id: 'heavy',
    label: 'Heavy',
    description: 'Low energy, carrying a lot',
    guidance: 'You do not need to solve everything right now. Put one thought down on paper or rest with soft rain.',
    accentBg: 'bg-surface-container-high dark:bg-night-container',
    accentText: 'text-on-surface dark:text-on-night-container',
  },
];

export const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: 'box',
    name: 'Box Breathing',
    cadenceLabel: '4s · 4s · 4s · 4s',
    description: 'Equal inhale, hold, exhale, and rest to steady your nervous system during busy moments.',
    bestFor: 'Scattered focus & midday reset',
    phases: { inhale: 4, holdTop: 4, exhale: 4, holdBottom: 4 },
    defaultCycles: 4,
  },
  {
    id: '478',
    name: 'Evening 4-7-8 Calm',
    cadenceLabel: '4s · 7s · 8s',
    description: 'Extended exhalation gently activates your parasympathetic rest response before sleep.',
    bestFor: 'Winding down & quiet sleep',
    phases: { inhale: 4, holdTop: 7, exhale: 8, holdBottom: 0 },
    defaultCycles: 4,
  },
  {
    id: 'coherent',
    name: 'Coherent Balance',
    cadenceLabel: '5s · 5s',
    description: 'Smooth continuous rhythm without breath holds for effortless heart-mind coherence.',
    bestFor: 'Daily sanctuary baseline',
    phases: { inhale: 5, holdTop: 0, exhale: 5, holdBottom: 0 },
    defaultCycles: 6,
  },
  {
    id: 'release',
    name: 'Gentle 4-6 Release',
    cadenceLabel: '4s · 6s',
    description: 'Slightly longer exhale than inhale to soften tension in the chest and shoulders.',
    bestFor: 'Easing emotional heaviness',
    phases: { inhale: 4, holdTop: 0, exhale: 6, holdBottom: 0 },
    defaultCycles: 5,
  },
];

export const JOURNAL_PROMPTS: string[] = [
  'What feels heavy right now that you can gently set down for the next hour?',
  'Name three small, quiet details you noticed today—light, warmth, sound, or kindness.',
  'If you spoke to yourself the way you speak to a tired friend, what would you say tonight?',
  'Where in your body are you holding tension, and what might it need right now?',
  'What is one thing that went well today, even if it felt ordinary?',
];

export const DEFAULT_WIND_DOWN_TASKS: WindDownTask[] = [
  {
    id: 'dim',
    label: 'Soften room lighting',
    detail: 'Switch harsh overhead bulbs for warm ambient light.',
    completed: false,
  },
  {
    id: 'breaths',
    label: 'Three slow exhales',
    detail: 'Drop your shoulders away from your ears on each breath out.',
    completed: false,
  },
  {
    id: 'park',
    label: 'Park tomorrow’s main task',
    detail: 'Write down one priority so your mind stops rehearsing it.',
    completed: false,
  },
  {
    id: 'hydrate',
    label: 'Warm tea or glass of water',
    detail: 'A quiet physical cue that the workday is complete.',
    completed: false,
  },
];

export const BODY_SCAN_STEPS: {
  title: string;
  durationLabel: string;
  instruction: string;
}[] = [
  {
    title: '01. Arriving in stillness',
    durationLabel: '1 min',
    instruction:
      'Let the weight of your body settle into the chair or mattress. You do not need to change your breath—simply notice the air entering and leaving.',
  },
  {
    title: '02. Forehead, eyes & jaw',
    durationLabel: '1 min',
    instruction:
      'Unclench your back teeth and let your tongue rest softly away from the roof of your mouth. Imagine the space between your eyebrows widening.',
  },
  {
    title: '03. Shoulders, chest & hands',
    durationLabel: '1 min',
    instruction:
      'Notice if your shoulders are lifted toward your ears. With your next exhale, allow them to drop by half an inch and soften your palms.',
  },
  {
    title: '04. Legs & quiet release',
    durationLabel: '1 min',
    instruction:
      'Feel the steady warmth in your calves and feet resting against the floor or blankets. Nothing else is required of you tonight.',
  },
];

export function getDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRelativeDateKey(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return getDateKey(d);
}

export function createSeedCheckIns(): MoodCheckIn[] {
  return [
    {
      id: 'seed-checkin-1',
      mood: 'grounded',
      note: 'Stepped outside for five minutes of morning air before opening emails.',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      dateKey: getRelativeDateKey(1),
    },
    {
      id: 'seed-checkin-2',
      mood: 'calm',
      note: 'Quiet evening tea and slow reading without checking notifications.',
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      dateKey: getRelativeDateKey(2),
    },
  ];
}

export function createSeedJournalEntries(): JournalEntry[] {
  return [
    {
      id: 'seed-journal-1',
      title: 'Giving the afternoon a slower pace',
      content:
        'Noticed my shoulders creeping up around noon. Took four slow breaths by the window and realized most of the urgency I felt was self-imposed.',
      promptUsed: 'Where in your body are you holding tension, and what might it need right now?',
      mood: 'grounded',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      dateKey: getRelativeDateKey(1),
    },
    {
      id: 'seed-journal-2',
      title: 'Small quiet details',
      content:
        'Sunlight cutting across the wooden desk, warm cardamom tea, and twenty uninterrupted minutes listening to rain outside.',
      promptUsed: 'Name three small, quiet details you noticed today—light, warmth, sound, or kindness.',
      mood: 'calm',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      dateKey: getRelativeDateKey(3),
    },
  ];
}

export function createSeedBreathLogs(): BreathSessionLog[] {
  return [
    {
      id: 'seed-breath-1',
      patternId: 'coherent',
      patternName: 'Coherent Balance',
      minutes: 4,
      cyclesCompleted: 6,
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      dateKey: getRelativeDateKey(1),
    },
    {
      id: 'seed-breath-2',
      patternId: '478',
      patternName: 'Evening 4-7-8 Calm',
      minutes: 3,
      cyclesCompleted: 4,
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      dateKey: getRelativeDateKey(2),
    },
  ];
}
