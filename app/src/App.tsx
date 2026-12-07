/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AuthUser, getStoredToken, mindnestApi, setStoredToken } from './api/client';
import { AccountModal } from './components/AccountModal';
import { AppShell } from './components/AppShell';
import { BreatheStudio } from './components/BreatheStudio';
import { HomeSanctuary } from './components/HomeSanctuary';
import { JournalView } from './components/JournalView';
import { OnboardingWelcome } from './components/OnboardingWelcome';
import { RestSanctuary } from './components/RestSanctuary';
import { SplashScreen } from './components/SplashScreen';
import {
  BREATHING_PATTERNS,
  createSeedBreathLogs,
  createSeedCheckIns,
  createSeedJournalEntries,
  DEFAULT_WIND_DOWN_TASKS,
  getDateKey,
  JOURNAL_PROMPTS,
} from './data/mindnestData';
import {
  BreathingPattern,
  BreathSessionLog,
  JournalEntry,
  MoodCheckIn,
  MoodId,
  UserPreferences,
  ViewRoute,
  WindDownTask,
} from './types/mindnest';

const STORAGE_KEYS = {
  prefs: 'mindnest_prefs_v1',
  checkIns: 'mindnest_checkins_v1',
  journal: 'mindnest_journal_v1',
  breath: 'mindnest_breath_v1',
  windDown: 'mindnest_winddown_v1',
};

function readStorage<T>(key: string, fallback: () => T): T {
  if (typeof window === 'undefined') return fallback();
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() =>
    readStorage<UserPreferences>(STORAGE_KEYS.prefs, () => ({
      name: '',
      intention: 'overthinking',
      dailyGoalMinutes: 5,
      hasCompletedOnboarding: false,
      darkMode: false,
    }))
  );

  const [checkIns, setCheckIns] = useState<MoodCheckIn[]>(() =>
    readStorage<MoodCheckIn[]>(STORAGE_KEYS.checkIns, createSeedCheckIns)
  );

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    readStorage<JournalEntry[]>(STORAGE_KEYS.journal, createSeedJournalEntries)
  );

  const [breathLogs, setBreathLogs] = useState<BreathSessionLog[]>(() =>
    readStorage<BreathSessionLog[]>(STORAGE_KEYS.breath, createSeedBreathLogs)
  );

  const [windDownTasks, setWindDownTasks] = useState<WindDownTask[]>(() =>
    readStorage<WindDownTask[]>(STORAGE_KEYS.windDown, () => DEFAULT_WIND_DOWN_TASKS)
  );

  const [cmsPatterns, setCmsPatterns] = useState<BreathingPattern[]>(BREATHING_PATTERNS);
  const [cmsPrompts, setCmsPrompts] = useState<string[]>(JOURNAL_PROMPTS);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isSynced, setIsSynced] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  // Always start on the faithful Stitch Splash Screen so users experience it immediately
  const [currentView, setCurrentView] = useState<ViewRoute>('splash');

  const hydrateFromBackend = async () => {
    const data = await mindnestApi.bootstrap();
    setPrefs(data.preferences);
    setCheckIns(data.checkIns);
    setJournalEntries(data.journalEntries);
    setBreathLogs(data.breathLogs);
    setWindDownTasks(data.windDownTasks);
    if (data.cms.breathingPatterns.length > 0) {
      setCmsPatterns(data.cms.breathingPatterns);
    }
    if (data.cms.journalPrompts.length > 0) {
      setCmsPrompts(data.cms.journalPrompts);
    }
    setIsSynced(true);
  };

  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      try {
        const existingToken = getStoredToken();
        if (existingToken) {
          const { user } = await mindnestApi.getMe();
          if (!active) return;
          setAuthUser(user);
          await hydrateFromBackend();
          return;
        }
        // Automatically connect to demo member account if the local database API is running
        const { user } = await mindnestApi.demoLogin();
        if (!active) return;
        setAuthUser(user);
        await hydrateFromBackend();
      } catch {
        if (!active) return;
        setIsSynced(false);
      }
    };
    void initAuth();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.checkIns, JSON.stringify(checkIns));
    } catch {
      // ignore
    }
  }, [checkIns]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.journal, JSON.stringify(journalEntries));
    } catch {
      // ignore
    }
  }, [journalEntries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.breath, JSON.stringify(breathLogs));
    } catch {
      // ignore
    }
  }, [breathLogs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.windDown, JSON.stringify(windDownTasks));
    } catch {
      // ignore
    }
  }, [windDownTasks]);

  const toggleDarkMode = () => {
    const next = !prefs.darkMode;
    setPrefs((prev) => ({ ...prev, darkMode: next }));
    if (isSynced) {
      void mindnestApi.updatePreferences({ darkMode: next }).catch(() => {});
    }
  };

  const handleSplashContinue = () => {
    setCurrentView(prefs.hasCompletedOnboarding ? 'home' : 'onboarding');
  };

  const handleCompleteOnboarding = (updated: UserPreferences) => {
    setPrefs(updated);
    setCurrentView('home');
    if (isSynced) {
      void mindnestApi.updatePreferences(updated).catch(() => {});
    }
  };

  const handleAddCheckIn = (mood: MoodId, note: string) => {
    const dateKey = getDateKey();
    const tempId = `checkin-${Date.now()}`;
    const newItem: MoodCheckIn = {
      id: tempId,
      mood,
      note,
      timestamp: new Date().toISOString(),
      dateKey,
    };
    setCheckIns((prev) => [newItem, ...prev]);

    if (isSynced) {
      void mindnestApi
        .createCheckIn(mood, note, dateKey)
        .then((saved) => {
          setCheckIns((prev) => prev.map((c) => (c.id === tempId ? saved : c)));
        })
        .catch(() => {});
    }
  };

  const handleLogBreathSession = (
    pattern: BreathingPattern,
    minutes: number,
    cyclesCompleted: number
  ) => {
    const dateKey = getDateKey();
    const tempId = `breath-${Date.now()}`;
    const log: BreathSessionLog = {
      id: tempId,
      patternId: pattern.id,
      patternName: pattern.name,
      minutes,
      cyclesCompleted,
      timestamp: new Date().toISOString(),
      dateKey,
    };
    setBreathLogs((prev) => [log, ...prev]);

    if (isSynced) {
      void mindnestApi
        .createBreathLog({
          patternId: pattern.id,
          patternName: pattern.name,
          minutes,
          cyclesCompleted,
          dateKey,
        })
        .then((saved) => {
          setBreathLogs((prev) => prev.map((b) => (b.id === tempId ? saved : b)));
        })
        .catch(() => {});
    }
  };

  const handleAddJournalEntry = (
    title: string,
    content: string,
    mood: MoodId,
    promptUsed?: string
  ) => {
    const dateKey = getDateKey();
    const tempId = `journal-${Date.now()}`;
    const entry: JournalEntry = {
      id: tempId,
      title,
      content,
      mood,
      promptUsed,
      createdAt: new Date().toISOString(),
      dateKey,
    };
    setJournalEntries((prev) => [entry, ...prev]);

    if (isSynced) {
      void mindnestApi
        .createJournal({ title, content, mood, promptUsed, dateKey })
        .then((saved) => {
          setJournalEntries((prev) => prev.map((j) => (j.id === tempId ? saved : j)));
        })
        .catch(() => {});
    }
  };

  const handleUpdateJournalEntry = (id: string, title: string, content: string, mood: MoodId) => {
    setJournalEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, title, content, mood } : item))
    );
    if (isSynced) {
      void mindnestApi.updateJournal(id, { title, content, mood }).catch(() => {});
    }
  };

  const handleDeleteJournalEntry = (id: string) => {
    setJournalEntries((prev) => prev.filter((item) => item.id !== id));
    if (isSynced) {
      void mindnestApi.deleteJournal(id).catch(() => {});
    }
  };

  const handleToggleWindDownTask = (id: string) => {
    setWindDownTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
    if (isSynced) {
      void mindnestApi.toggleWindDown(id).catch(() => {});
    }
  };

  const handleResetWindDownTasks = () => {
    setWindDownTasks(DEFAULT_WIND_DOWN_TASKS);
    if (isSynced) {
      void mindnestApi.resetWindDown().catch(() => {});
    }
  };

  const handleGenerateReflection = async () => {
    if (isSynced) {
      try {
        return await mindnestApi.generateInsight();
      } catch {
        // fall through to local reflection
      }
    }
    const latest = checkIns[0]?.mood ?? 'quiet';
    return {
      reflection: `You checked in feeling ${latest}. Take four unhurried breaths before moving to the next task—you do not have to carry everything at once.`,
      source: 'local-engine',
    };
  };

  const handleLogin = async (email: string, password: string) => {
    const { user } = await mindnestApi.login(email, password);
    setAuthUser(user);
    await hydrateFromBackend();
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    const { user } = await mindnestApi.register(name, email, password);
    setAuthUser(user);
    await hydrateFromBackend();
  };

  const handleDemoLogin = async () => {
    const { user } = await mindnestApi.demoLogin();
    setAuthUser(user);
    await hydrateFromBackend();
  };

  const handleLogout = () => {
    setStoredToken(null);
    setAuthUser(null);
    setIsSynced(false);
  };

  if (currentView === 'splash') {
    return (
      <SplashScreen
        onContinue={handleSplashContinue}
        onQuickBreathe={() => {
          setPrefs((prev) => ({ ...prev, hasCompletedOnboarding: true }));
          setCurrentView('breathe');
        }}
        hasOnboarded={prefs.hasCompletedOnboarding}
        darkMode={prefs.darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  if (currentView === 'onboarding') {
    return (
      <OnboardingWelcome
        initialPrefs={prefs}
        onComplete={handleCompleteOnboarding}
        onBackToSplash={() => setCurrentView('splash')}
        onToggleDarkMode={toggleDarkMode}
      />
    );
  }

  return (
    <>
      <AppShell
        currentView={currentView}
        onNavigate={setCurrentView}
        darkMode={prefs.darkMode}
        onToggleDarkMode={toggleDarkMode}
        accountLabel={authUser?.name || authUser?.email || 'Account'}
        isSynced={isSynced}
        onOpenAccount={() => setAccountModalOpen(true)}
      >
        {currentView === 'home' ? (
          <HomeSanctuary
            prefs={prefs}
            checkIns={checkIns}
            journalEntries={journalEntries}
            breathLogs={breathLogs}
            onAddCheckIn={handleAddCheckIn}
            onNavigate={setCurrentView}
            onOpenOnboarding={() => setCurrentView('onboarding')}
            onGenerateReflection={handleGenerateReflection}
          />
        ) : null}

        {currentView === 'breathe' ? (
          <BreatheStudio patterns={cmsPatterns} onLogSession={handleLogBreathSession} />
        ) : null}

        {currentView === 'journal' ? (
          <JournalView
            entries={journalEntries}
            prompts={cmsPrompts}
            onAddEntry={handleAddJournalEntry}
            onUpdateEntry={handleUpdateJournalEntry}
            onDeleteEntry={handleDeleteJournalEntry}
          />
        ) : null}

        {currentView === 'rest' ? (
          <RestSanctuary
            windDownTasks={windDownTasks}
            onToggleTask={handleToggleWindDownTask}
            onResetTasks={handleResetWindDownTasks}
          />
        ) : null}
      </AppShell>

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        user={authUser}
        isSynced={isSynced}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onDemoLogin={handleDemoLogin}
        onLogout={handleLogout}
      />
    </>
  );
}
