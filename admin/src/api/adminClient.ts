const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';
const ADMIN_TOKEN_KEY = 'mindnest_admin_token';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface OverviewResponse {
  kpis: {
    totalUsers: number;
    totalCheckIns: number;
    totalJournals: number;
    totalBreathMinutes: number;
    totalBreathCycles: number;
    totalWaitlist: number;
    newWaitlist: number;
  };
  moodBreakdown: Record<string, number>;
  dailyTrend: {
    dateKey: string;
    label: string;
    checkIns: number;
    journals: number;
    breathMinutes: number;
  }[];
}

export interface DirectoryUser {
  id: string;
  email: string;
  name: string;
  role: string;
  intention: string;
  dailyGoalMinutes: number;
  hasCompletedOnboarding: boolean;
  createdAt: string;
  counts: {
    checkIns: number;
    journalEntries: number;
    breathLogs: number;
  };
}

export interface CmsPattern {
  id: string;
  slug: string;
  name: string;
  cadenceLabel: string;
  description: string;
  bestFor: string;
  inhaleSec: number;
  holdTopSec: number;
  exhaleSec: number;
  holdBottomSec: number;
  defaultCycles: number;
  isActive: boolean;
}

export interface CmsPrompt {
  id: string;
  promptText: string;
  category: string;
  isActive: boolean;
  createdAt: string;
}

export interface WaitlistLead {
  id: string;
  name: string;
  email: string;
  intention: string;
  source: string;
  status: 'new' | 'invited' | 'onboarded';
  createdAt: string;
}

export function getAdminToken(): string | null {
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // ignore
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const adminApi = {
  async login(email: string, password: string): Promise<AdminUser> {
    const res = await request<{ token: string; user: AdminUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.user.role !== 'admin') {
      throw new Error('This account does not have administrator privileges.');
    }
    setAdminToken(res.token);
    return res.user;
  },

  async getMe(): Promise<AdminUser> {
    const res = await request<{ user: AdminUser }>('/auth/me');
    if (res.user.role !== 'admin') {
      throw new Error('Administrator privileges required.');
    }
    return res.user;
  },

  async getOverview(): Promise<OverviewResponse> {
    return request<OverviewResponse>('/admin/overview');
  },

  async getUsers(): Promise<{ users: DirectoryUser[] }> {
    return request<{ users: DirectoryUser[] }>('/admin/users');
  },

  async getContent(): Promise<{ patterns: CmsPattern[]; prompts: CmsPrompt[] }> {
    return request<{ patterns: CmsPattern[]; prompts: CmsPrompt[] }>('/admin/content');
  },

  async createPrompt(promptText: string, category: string): Promise<CmsPrompt> {
    return request<CmsPrompt>('/admin/content/prompts', {
      method: 'POST',
      body: JSON.stringify({ promptText, category }),
    });
  },

  async togglePrompt(id: string, isActive: boolean): Promise<CmsPrompt> {
    return request<CmsPrompt>(`/admin/content/prompts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },

  async deletePrompt(id: string): Promise<void> {
    return request<void>(`/admin/content/prompts/${id}`, { method: 'DELETE' });
  },

  async createPattern(payload: {
    name: string;
    description: string;
    bestFor: string;
    inhaleSec: number;
    holdTopSec: number;
    exhaleSec: number;
    holdBottomSec: number;
    defaultCycles: number;
  }): Promise<CmsPattern> {
    return request<CmsPattern>('/admin/content/patterns', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async togglePattern(id: string, isActive: boolean): Promise<CmsPattern> {
    return request<CmsPattern>(`/admin/content/patterns/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },

  async getWaitlist(): Promise<{ leads: WaitlistLead[] }> {
    return request<{ leads: WaitlistLead[] }>('/admin/waitlist');
  },

  async updateWaitlistStatus(
    id: string,
    status: 'new' | 'invited' | 'onboarded'
  ): Promise<WaitlistLead> {
    return request<WaitlistLead>(`/admin/waitlist/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};
