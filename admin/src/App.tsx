import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  ExternalLink,
  FileText,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  adminApi,
  AdminUser,
  CmsPattern,
  CmsPrompt,
  DirectoryUser,
  getAdminToken,
  OverviewResponse,
  setAdminToken,
  WaitlistLead,
} from './api/adminClient';
import { AdminLogin } from './components/AdminLogin';
import { ContentCmsPanel } from './components/ContentCmsPanel';
import { OverviewPanel } from './components/OverviewPanel';
import { UsersPanel } from './components/UsersPanel';
import { WaitlistPanel } from './components/WaitlistPanel';

type AdminTab = 'overview' | 'users' | 'content' | 'waitlist';

export default function App() {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [patterns, setPatterns] = useState<CmsPattern[]>([]);
  const [prompts, setPrompts] = useState<CmsPrompt[]>([]);
  const [leads, setLeads] = useState<WaitlistLead[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadAllData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [ov, us, cm, wl] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getUsers(),
        adminApi.getContent(),
        adminApi.getWaitlist(),
      ]);
      setOverview(ov);
      setUsers(us.users);
      setPatterns(cm.patterns);
      setPrompts(cm.prompts);
      setLeads(wl.leads);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        if (getAdminToken()) {
          const user = await adminApi.getMe();
          setAdminUser(user);
          await loadAllData();
        }
      } catch {
        setAdminToken(null);
      } finally {
        setCheckingAuth(false);
      }
    };
    void init();
  }, [loadAllData]);

  const handleLogin = async (email: string, password: string) => {
    const user = await adminApi.login(email, password);
    setAdminUser(user);
    await loadAllData();
  };

  const handleLogout = () => {
    setAdminToken(null);
    setAdminUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-sm text-on-surface-muted">
        Loading MindNest Admin Console...
      </div>
    );
  }

  if (!adminUser) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Analytics Overview', icon: BarChart3 },
    { id: 'users', label: 'Users Directory', icon: Users },
    { id: 'content', label: 'Content CMS', icon: FileText },
    { id: 'waitlist', label: 'Waitlist CRM', icon: UserPlus },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="sticky top-0 z-30 bg-surface-card/95 backdrop-blur-md border-b border-outline">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary-container text-primary-deep flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-[Poppins] text-sm font-semibold tracking-wider text-on-surface">
                MINDNEST ADMIN
              </p>
              <p className="text-[11px] text-on-surface-muted">{adminUser.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="http://localhost:3000"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex min-h-[36px] px-3 py-1.5 rounded-xl border border-outline bg-surface text-xs font-medium text-on-surface hover:bg-primary-container/30 items-center gap-1.5"
            >
              <span>App</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="http://localhost:3001"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex min-h-[36px] px-3 py-1.5 rounded-xl border border-outline bg-surface text-xs font-medium text-on-surface hover:bg-primary-container/30 items-center gap-1.5"
            >
              <span>Website</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={() => void loadAllData()}
              disabled={refreshing}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-outline bg-surface text-xs font-medium inline-flex items-center gap-1.5 hover:bg-primary-container/30"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-primary-deep text-white text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-95"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-6 space-y-6 flex-1">
        <nav className="flex flex-wrap gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 border transition-colors ${
                  active
                    ? 'bg-primary-deep text-white border-primary-deep'
                    : 'bg-surface-card text-on-surface border-outline hover:bg-primary-container/30'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {activeTab === 'overview' && overview ? <OverviewPanel data={overview} /> : null}
        {activeTab === 'users' ? <UsersPanel users={users} /> : null}
        {activeTab === 'content' ? (
          <ContentCmsPanel patterns={patterns} prompts={prompts} onRefresh={loadAllData} />
        ) : null}
        {activeTab === 'waitlist' ? <WaitlistPanel leads={leads} onRefresh={loadAllData} /> : null}
      </div>
    </div>
  );
}
