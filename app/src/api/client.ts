import {
  BreathingPattern,
  BreathSessionLog,
  JournalEntry,
  MoodCheckIn,
  MoodId,
  UserPreferences,
  WindDownTask,
} from '../types/mindnest';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';
const TOKEN_KEY = 'mindnest_auth_token';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface BootstrapResponse {
  preferences: UserPreferences;
  checkIns: MoodCheckIn[];
  journalEntries: JournalEntry[];
  breathLogs: BreathSessionLog[];
  windDownTasks: WindDownTask[];
  cms: {
    breathingPatterns: BreathingPattern[];
    journalPrompts: string[];
  };
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const mindnestApi = {
  async demoLogin(): Promise<{ token: string; user: AuthUser }> {
    const res = await request<{ token: string; user: AuthUser }>('/auth/demo', { method: 'POST' });
    setStoredToken(res.token);
    return res;
  },

  async login(email: string, password: string): Promise<{ token: string; user: AuthUser }> {
    const res = await request<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.token);
    return res;
  },

  async register(
    name: string,
    email: string,
    password: string
  ): Promise<{ token: string; user: AuthUser }> {
    const res = await request<{ token: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setStoredToken(res.token);
    return res;
  },

  async getMe(): Promise<{ user: AuthUser }> {
    return request<{ user: AuthUser }>('/auth/me');
  },

  async bootstrap(): Promise<BootstrapResponse> {
    return request<BootstrapResponse>('/bootstrap');
  },

  async updatePreferences(prefs: Partial<UserPreferences>): Promise<{ preferences: UserPreferences }> {
    return request<{ preferences: UserPreferences }>('/preferences', {
      method: 'PATCH',
      body: JSON.stringify(prefs),
    });
  },

  async createCheckIn(mood: MoodId, note: string, dateKey: string): Promise<MoodCheckIn> {
    return request<MoodCheckIn>('/checkins', {
      method: 'POST',
      body: JSON.stringify({ mood, note, dateKey }),
    });
  },

  async createJournal(payload: {
    title: string;
    content: string;
    mood: MoodId;
    promptUsed?: string;
    dateKey: string;
  }): Promise<JournalEntry> {
    return request<JournalEntry>('/journal', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateJournal(
    id: string,
    payload: { title: string; content: string; mood: MoodId }
  ): Promise<JournalEntry> {
    return request<JournalEntry>(`/journal/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async deleteJournal(id: string): Promise<void> {
    return request<void>(`/journal/${id}`, { method: 'DELETE' });
  },

  async createBreathLog(payload: {
    patternId: string;
    patternName: string;
    minutes: number;
    cyclesCompleted: number;
    dateKey: string;
  }): Promise<BreathSessionLog> {
    return request<BreathSessionLog>('/breath-logs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async toggleWindDown(taskId: string): Promise<WindDownTask> {
    return request<WindDownTask>(`/winddown/${taskId}/toggle`, { method: 'PATCH' });
  },

  async resetWindDown(): Promise<{ windDownTasks: WindDownTask[] }> {
    return request<{ windDownTasks: WindDownTask[] }>('/winddown/reset', { method: 'POST' });
  },

  async generateInsight(): Promise<{ reflection: string; source: 'gemini' | 'local-engine' }> {
    return request<{ reflection: string; source: 'gemini' | 'local-engine' }>('/insights', {
      method: 'POST',
    });
  },
};
