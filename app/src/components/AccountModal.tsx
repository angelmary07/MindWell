import React, { useState } from 'react';
import { Cloud, CloudOff, LogOut, Sparkles, UserCheck, X } from 'lucide-react';
import { AuthUser } from '../api/client';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AuthUser | null;
  isSynced: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (name: string, email: string, password: string) => Promise<void>;
  onDemoLogin: () => Promise<void>;
  onLogout: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  user,
  isSynced,
  onLogin,
  onRegister,
  onDemoLogin,
  onLogout,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onLogin(email, password);
      } else {
        await onRegister(name, email, password);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await onDemoLogin();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Database API unreachable.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="MindNest Account & Cloud Sync"
    >
      <div className="w-full max-w-md rounded-3xl bg-surface-container-lowest dark:bg-night-surface border border-outline-variant dark:border-white/15 p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-primary-deep dark:text-primary">
              Sanctuary Account
            </p>
            <h2 className="font-[Poppins] text-lg font-semibold text-on-surface dark:text-on-night-surface mt-0.5">
              {user ? 'Synced with MindNest Database' : 'Sign in or switch account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-outline-variant dark:border-white/15 flex items-center justify-center text-on-surface-muted dark:text-on-night-container hover:bg-surface-container-low dark:hover:bg-night-container"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-surface-container-low dark:bg-night-container text-xs">
          {isSynced ? (
            <>
              <Cloud className="w-4 h-4 text-success dark:text-secondary shrink-0" />
              <span className="text-on-surface dark:text-on-night-surface">
                Connected to MindNest SQLite API (<code className="font-mono">localhost:4000</code>)
              </span>
            </>
          ) : (
            <>
              <CloudOff className="w-4 h-4 text-warning shrink-0" />
              <span className="text-on-surface-muted dark:text-on-night-container">
                Offline local mode — start <code className="font-mono">database/</code> server to sync.
              </span>
            </>
          )}
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border border-outline-variant dark:border-white/15 bg-surface dark:bg-night-container/60 space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-on-surface dark:text-on-night-surface">
                <UserCheck className="w-4 h-4 text-primary-deep dark:text-primary" />
                <span>{user.name || 'MindNest Member'}</span>
              </div>
              <p className="text-xs text-on-surface-muted dark:text-on-night-container">{user.email}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full min-h-[44px] rounded-xl border border-outline-variant dark:border-white/15 text-sm font-medium text-on-surface dark:text-on-night-surface hover:bg-surface-container-low dark:hover:bg-night-container inline-flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out (switch to local mode)</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-surface-container-low dark:bg-night-container">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                  mode === 'login'
                    ? 'bg-surface-container-lowest dark:bg-night-surface text-on-surface dark:text-on-night-surface shadow-xs'
                    : 'text-on-surface-muted dark:text-on-night-container'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                  mode === 'register'
                    ? 'bg-surface-container-lowest dark:bg-night-surface text-on-surface dark:text-on-night-surface shadow-xs'
                    : 'text-on-surface-muted dark:text-on-night-container'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'register' ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name (e.g. Maya)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant dark:border-white/15 bg-surface dark:bg-night-container text-sm text-on-surface dark:text-on-night-surface"
                />
              ) : null}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant dark:border-white/15 bg-surface dark:bg-night-container text-sm text-on-surface dark:text-on-night-surface"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant dark:border-white/15 bg-surface dark:bg-night-container text-sm text-on-surface dark:text-on-night-surface"
              />

              {error ? <p className="text-xs text-error">{error}</p> : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] rounded-xl bg-primary-deep dark:bg-primary text-white dark:text-on-primary text-sm font-medium hover:opacity-95 disabled:opacity-60"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign in to Sanctuary'
                    : 'Create Account'}
              </button>
            </form>

            <div className="pt-2 border-t border-outline-variant dark:border-white/10">
              <button
                type="button"
                onClick={handleDemo}
                disabled={submitting}
                className="w-full min-h-[42px] rounded-xl bg-secondary-container dark:bg-night-container text-on-secondary-container dark:text-on-night-container text-xs font-medium hover:opacity-90 inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>1-Click Demo Member (maya@mindnest.app)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
