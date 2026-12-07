import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DirectoryUser } from '../api/adminClient';

export const UsersPanel: React.FC<{ users: DirectoryUser[] }> = ({ users }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.intention.toLowerCase().includes(q)
    );
  }, [users, query]);

  return (
    <div className="rounded-2xl bg-surface-card border border-outline p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-[Poppins] text-base font-semibold text-on-surface">
            Member Directory
          </h2>
          <p className="text-xs text-on-surface-muted">
            {users.length} registered accounts in SQLite
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, intention..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-outline bg-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-outline text-on-surface-muted">
              <th className="py-3 pr-4 font-medium">User</th>
              <th className="py-3 px-4 font-medium">Role</th>
              <th className="py-3 px-4 font-medium">Intention</th>
              <th className="py-3 px-4 font-medium">Goal</th>
              <th className="py-3 px-4 font-medium">Check-ins</th>
              <th className="py-3 px-4 font-medium">Journals</th>
              <th className="py-3 pl-4 font-medium">Breath Logs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-surface/60">
                <td className="py-3.5 pr-4">
                  <p className="font-medium text-on-surface">{user.name}</p>
                  <p className="text-on-surface-muted">{user.email}</p>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono text-[11px] ${
                      user.role === 'admin'
                        ? 'bg-primary-container text-primary-deep'
                        : 'bg-secondary-container text-emerald-900'
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="py-3.5 px-4 capitalize text-on-surface">{user.intention}</td>
                <td className="py-3.5 px-4 font-mono">{user.dailyGoalMinutes}m/day</td>
                <td className="py-3.5 px-4 font-mono">{user.counts.checkIns}</td>
                <td className="py-3.5 px-4 font-mono">{user.counts.journalEntries}</td>
                <td className="py-3.5 pl-4 font-mono">{user.counts.breathLogs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
