import React from 'react';
import { BookOpen, Cloud, CloudOff, Home, Moon, Sun, Wind } from 'lucide-react';
import { ViewRoute } from '../types/mindnest';
import { MindNestLogo } from './MindNestLogo';

interface AppShellProps {
  currentView: Exclude<ViewRoute, 'splash' | 'onboarding'>;
  onNavigate: (view: ViewRoute) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  accountLabel?: string;
  isSynced?: boolean;
  onOpenAccount?: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: Exclude<ViewRoute, 'splash' | 'onboarding'>;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Today', icon: Home },
  { id: 'breathe', label: 'Breathe', icon: Wind },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'rest', label: 'Rest', icon: Moon },
];

export const AppShell: React.FC<AppShellProps> = ({
  currentView,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  accountLabel,
  isSynced = false,
  onOpenAccount,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-surface dark:bg-night-surface text-on-surface dark:text-on-night-surface transition-colors duration-300">
      {/* Desktop Top Bar Contract: [Brand title, one line] — [4 nav links] — [1 primary action] */}
      <header className="sticky top-0 z-30 bg-surface/90 dark:bg-night-surface/90 backdrop-blur-md border-b border-outline-variant dark:border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <span className="w-8 h-8 rounded-lg bg-primary-container dark:bg-night-container flex items-center justify-center border border-outline-variant dark:border-white/15 text-on-surface dark:text-on-night-surface">
              <MindNestLogo className="w-5 h-5" />
            </span>
            <span className="font-[Poppins] text-base font-semibold tracking-widest text-on-surface dark:text-on-night-surface">
              MINDNEST
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-on-surface dark:text-on-night-surface border-primary-deep dark:border-primary'
                      : 'text-on-surface-muted dark:text-on-night-container border-transparent hover:text-on-surface dark:hover:text-on-night-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Account Sync + Theme Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            {onOpenAccount ? (
              <button
                type="button"
                onClick={onOpenAccount}
                title={isSynced ? 'Synced with MindNest Database' : 'Offline Local Mode'}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/15 text-xs font-medium text-on-surface dark:text-on-night-surface hover:bg-surface-container-low dark:hover:bg-night-container/80 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {isSynced ? (
                  <Cloud className="w-3.5 h-3.5 text-success dark:text-secondary" />
                ) : (
                  <CloudOff className="w-3.5 h-3.5 text-warning" />
                )}
                <span>{accountLabel || 'Account'}</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-surface-container-lowest dark:bg-night-container border border-outline-variant dark:border-white/15 text-xs font-medium text-on-surface dark:text-on-night-surface hover:bg-surface-container-low dark:hover:bg-night-container/80 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{darkMode ? 'Day Cream' : 'Night Mode'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-9 pb-24 md:pb-12">
        {children}
      </main>

      {/* Subtle Desktop Footer */}
      <footer className="hidden md:block border-t border-outline-variant/80 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-8 py-5 flex items-center justify-between text-xs text-on-surface-muted dark:text-on-night-container">
          <span>MindNest — Your mind deserves a little space.</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('splash')}
              className="hover:text-on-surface dark:hover:text-on-night-surface transition-colors"
            >
              Welcome Screen
            </button>
            <button
              type="button"
              onClick={() => onNavigate('onboarding')}
              className="hover:text-on-surface dark:hover:text-on-night-surface transition-colors"
            >
              Preferences
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 dark:bg-night-surface/95 backdrop-blur-md border-t border-outline-variant dark:border-white/10"
      >
        <div className="grid grid-cols-4 items-center h-16 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-primary-deep dark:text-primary'
                    : 'text-on-surface-muted dark:text-on-night-container'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-medium leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
