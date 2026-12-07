import React from 'react';
import { Download } from 'lucide-react';
import { adminApi, WaitlistLead } from '../api/adminClient';

interface WaitlistPanelProps {
  leads: WaitlistLead[];
  onRefresh: () => Promise<void>;
}

export const WaitlistPanel: React.FC<WaitlistPanelProps> = ({ leads, onRefresh }) => {
  const handleStatusChange = async (id: string, status: 'new' | 'invited' | 'onboarded') => {
    await adminApi.updateWaitlistStatus(id, status);
    await onRefresh();
  };

  const handleExportCsv = () => {
    const header = 'Name,Email,Intention,Source,Status,CreatedAt';
    const rows = leads.map((l) =>
      [l.name, l.email, l.intention, l.source, l.status, l.createdAt]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mindnest-waitlist-leads.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl bg-surface-card border border-outline p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-[Poppins] text-base font-semibold text-on-surface">
            Website Waitlist & Leads CRM
          </h2>
          <p className="text-xs text-on-surface-muted">
            Leads submitted on the public website appear here in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[38px] px-4 py-2 rounded-xl border border-outline bg-surface text-xs font-medium text-on-surface hover:bg-primary-container/40 inline-flex items-center gap-2 self-start"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-outline text-on-surface-muted">
              <th className="py-3 pr-4 font-medium">Lead</th>
              <th className="py-3 px-4 font-medium">Intention</th>
              <th className="py-3 px-4 font-medium">Source</th>
              <th className="py-3 px-4 font-medium">Submitted</th>
              <th className="py-3 pl-4 font-medium">Pipeline Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-surface/60">
                <td className="py-3.5 pr-4">
                  <p className="font-medium text-on-surface">{lead.name}</p>
                  <p className="text-on-surface-muted">{lead.email}</p>
                </td>
                <td className="py-3.5 px-4 capitalize">{lead.intention}</td>
                <td className="py-3.5 px-4 font-mono">{lead.source}</td>
                <td className="py-3.5 px-4 text-on-surface-muted">
                  {new Date(lead.createdAt).toLocaleDateString()}
                </td>
                <td className="py-3.5 pl-4">
                  <select
                    value={lead.status}
                    onChange={(e) =>
                      void handleStatusChange(
                        lead.id,
                        e.target.value as 'new' | 'invited' | 'onboarded'
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-outline bg-surface text-xs font-medium"
                  >
                    <option value="new">New</option>
                    <option value="invited">Invited</option>
                    <option value="onboarded">Onboarded</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
