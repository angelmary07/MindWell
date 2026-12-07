import React from 'react';
import { BookOpen, HeartHandshake, Users, UserPlus, Wind } from 'lucide-react';
import { OverviewResponse } from '../api/adminClient';

export const OverviewPanel: React.FC<{ data: OverviewResponse }> = ({ data }) => {
  const { kpis, moodBreakdown, dailyTrend } = data;
  const totalMoodEntries = Object.values(moodBreakdown).reduce((a, b) => a + b, 0) || 1;
  const maxTrendValue = Math.max(
    1,
    ...dailyTrend.map((d) => d.checkIns + d.journals + d.breathMinutes)
  );

  const cards = [
    { label: 'Total Accounts', value: kpis.totalUsers, icon: Users, sub: 'Members & Curators' },
    { label: 'Mood Check-ins', value: kpis.totalCheckIns, icon: HeartHandshake, sub: 'Logged entries' },
    {
      label: 'Mindful Minutes',
      value: `${kpis.totalBreathMinutes}m`,
      icon: Wind,
      sub: `${kpis.totalBreathCycles} breath cycles`,
    },
    { label: 'Journal Entries', value: kpis.totalJournals, icon: BookOpen, sub: 'Private reflections' },
    {
      label: 'Waitlist Leads',
      value: kpis.totalWaitlist,
      icon: UserPlus,
      sub: `${kpis.newWaitlist} awaiting invite`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-surface-card border border-outline p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-muted">{card.label}</span>
                <Icon className="w-4 h-4 text-primary-deep" />
              </div>
              <p className="font-[Poppins] text-2xl font-semibold text-on-surface">{card.value}</p>
              <p className="text-xs text-on-surface-muted">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Activity Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-surface-card border border-outline p-6 space-y-5">
          <div>
            <h2 className="font-[Poppins] text-base font-semibold text-on-surface">
              7-Day Sanctuary Activity
            </h2>
            <p className="text-xs text-on-surface-muted">
              Combined check-ins, journals, and breathing minutes per day
            </p>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {dailyTrend.map((day) => {
              const score = day.checkIns + day.journals + day.breathMinutes;
              const pct = Math.max(8, Math.round((score / maxTrendValue) * 100));
              return (
                <div key={day.dateKey} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-[11px] text-on-surface-muted">{score}</span>
                  <div className="w-full max-w-[38px] bg-surface rounded-xl h-32 flex items-end overflow-hidden border border-outline">
                    <div
                      className="w-full bg-gradient-to-t from-primary-deep to-primary rounded-t-lg transition-all"
                      style={{ height: `${pct}%` }}
                      title={`${day.dateKey}: ${day.checkIns} check-ins, ${day.journals} journals, ${day.breathMinutes}m breath`}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-on-surface-muted">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mood Distribution */}
        <div className="lg:col-span-5 rounded-2xl bg-surface-card border border-outline p-6 space-y-4">
          <div>
            <h2 className="font-[Poppins] text-base font-semibold text-on-surface">
              Mood Distribution
            </h2>
            <p className="text-xs text-on-surface-muted">
              Aggregate emotional check-in breakdown
            </p>
          </div>

          <div className="space-y-3 pt-1">
            {Object.entries(moodBreakdown).map(([mood, count]) => {
              const pct = Math.round((count / totalMoodEntries) * 100);
              return (
                <div key={mood} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="capitalize font-medium text-on-surface">{mood}</span>
                    <span className="font-mono text-on-surface-muted">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface overflow-hidden border border-outline">
                    <div
                      className="h-full rounded-full bg-primary-deep"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
