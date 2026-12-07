import React, { useState } from 'react';
import { Lock, ShieldCheck, Sparkles } from 'lucide-react';

interface AdminLoginProps {
  onLogin: (email: string, password: string) => Promise<void>;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onLogin(email, password);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to authenticate. Ensure database/ API is running on port 4000.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@mindnest.app');
    setPassword('admin123');
    setError(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md rounded-3xl bg-surface-card border border-outline p-7 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-primary-container text-primary-deep flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-[Poppins] text-2xl font-semibold text-on-surface">
            MindNest Admin Console
          </h1>
          <p className="text-sm text-on-surface-muted">
            Sign in with an administrator account to manage wellbeing content, users, and waitlist
            leads.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-xs font-medium text-on-surface">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mindnest.app"
              className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-xs font-medium text-on-surface">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {error ? <p className="text-xs text-red-700">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] rounded-xl bg-primary-deep text-white text-sm font-medium hover:opacity-95 inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? 'Verifying...' : 'Sign In to Console'}</span>
          </button>
        </form>

        <div className="pt-3 border-t border-outline">
          <button
            type="button"
            onClick={handleFillDemo}
            className="w-full min-h-[40px] rounded-xl bg-primary-container text-primary-deep text-xs font-medium hover:opacity-90 inline-flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fill Demo Admin (admin@mindnest.app / admin123)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
