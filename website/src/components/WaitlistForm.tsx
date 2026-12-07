import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';

export const WaitlistForm: React.FC<{ onSuccess?: () => void }> = ({ onSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [intention, setIntention] = useState('overthinking');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    try {
      const res = await fetch(`${API_BASE}/public/waitlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, intention }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || 'Unable to submit request.');
      }
      setStatus('success');
      setName('');
      setEmail('');
      onSuccess?.();
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not reach the database API on port 4000. Start database/ first.'
      );
    }
  };

  if (status === 'success') {
    return (
      <div className="rounded-3xl bg-secondary-container/70 border border-secondary p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-2.5 text-on-surface font-[Poppins] text-lg font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          <span>You’re on the MindNest Early Access list</span>
        </div>
        <p className="text-sm text-on-surface-muted leading-relaxed">
          Your submission was persisted directly to the SQLite database via{' '}
          <code className="font-mono text-xs bg-white/70 px-1.5 py-0.5 rounded">
            POST /api/public/waitlist
          </code>{' '}
          and is now visible in the Admin Console.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="text-xs font-medium text-primary-deep underline underline-offset-4"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-surface-card border border-outline p-6 sm:p-8 shadow-sm space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="wl-name" className="block text-xs font-medium text-on-surface">
            Full Name
          </label>
          <input
            id="wl-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Jordan Lee"
            className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="wl-email" className="block text-xs font-medium text-on-surface">
            Work or Personal Email
          </label>
          <input
            id="wl-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jordan@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="wl-intention" className="block text-xs font-medium text-on-surface">
          Primary Wellbeing Goal
        </label>
        <select
          id="wl-intention"
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-outline bg-surface text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="overthinking">Quiet Overthinking</option>
          <option value="rest">Deepen Evening Rest</option>
          <option value="focus">Gentle Daily Focus</option>
          <option value="grounding">Emotional Grounding</option>
        </select>
      </div>

      {status === 'error' ? <p className="text-xs text-red-700">{errorMessage}</p> : null}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-primary-deep text-white text-sm font-medium hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <span>{status === 'submitting' ? 'Saving to Database...' : 'Request Early Access'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
};
