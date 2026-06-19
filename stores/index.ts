import { create } from 'zustand';
import type { MoodLevel } from '@/constants/theme';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MoodEntry {
  id: string;
  user_id: string;
  mood_level: MoodLevel;
  note?: string;
  tags?: string[];
  ai_insight?: string;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  title?: string;
  content: string;
  mood_level?: MoodLevel;
  ai_reflection?: string;
  word_count?: number;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  avatar_url?: string;
  streak: number;
  notification_time?: string;
}

// ─── Mood Store ───────────────────────────────────────────────────────────────

interface MoodState {
  entries: MoodEntry[];
  todaysMood: MoodEntry | null;
  isLoading: boolean;
  setEntries: (entries: MoodEntry[]) => void;
  addEntry: (entry: MoodEntry) => void;
  setTodaysMood: (entry: MoodEntry | null) => void;
  setLoading: (loading: boolean) => void;
  getAverageMood: (days?: number) => number;
  getMoodTrend: () => 'improving' | 'declining' | 'stable';
}

export const useMoodStore = create<MoodState>((set, get) => ({
  entries: [],
  todaysMood: null,
  isLoading: false,

  setEntries: (entries) => set({ entries }),
  addEntry: (entry) =>
    set((state) => ({
      entries: [entry, ...state.entries],
      todaysMood: entry,
    })),
  setTodaysMood: (entry) => set({ todaysMood: entry }),
  setLoading: (loading) => set({ isLoading: loading }),

  getAverageMood: (days = 7) => {
    const { entries } = get();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const recent = entries.filter((e) => new Date(e.created_at) > cutoff);
    if (!recent.length) return 0;
    return recent.reduce((sum, e) => sum + e.mood_level, 0) / recent.length;
  },

  getMoodTrend: () => {
    const { entries } = get();
    if (entries.length < 4) return 'stable';
    const last4 = entries.slice(0, 4).map((e) => e.mood_level);
    const recent = (last4[0] + last4[1]) / 2;
    const earlier = (last4[2] + last4[3]) / 2;
    if (recent > earlier + 0.4) return 'improving';
    if (recent < earlier - 0.4) return 'declining';
    return 'stable';
  },
}));

// ─── Journal Store ────────────────────────────────────────────────────────────

interface JournalState {
  entries: JournalEntry[];
  activeEntry: JournalEntry | null;
  isLoading: boolean;
  draftContent: string;
  setEntries: (entries: JournalEntry[]) => void;
  addEntry: (entry: JournalEntry) => void;
  updateEntry: (id: string, updates: Partial<JournalEntry>) => void;
  deleteEntry: (id: string) => void;
  setActiveEntry: (entry: JournalEntry | null) => void;
  setDraft: (content: string) => void;
  setLoading: (loading: boolean) => void;
  getTotalWords: () => number;
  getStreakDays: () => number;
}

export const useJournalStore = create<JournalState>((set, get) => ({
  entries: [],
  activeEntry: null,
  isLoading: false,
  draftContent: '',

  setEntries: (entries) => set({ entries }),
  addEntry: (entry) =>
    set((state) => ({ entries: [entry, ...state.entries] })),
  updateEntry: (id, updates) =>
    set((state) => ({
      entries: state.entries.map((e) =>
        e.id === id ? { ...e, ...updates } : e
      ),
    })),
  deleteEntry: (id) =>
    set((state) => ({
      entries: state.entries.filter((e) => e.id !== id),
    })),
  setActiveEntry: (entry) => set({ activeEntry: entry }),
  setDraft: (content) => set({ draftContent: content }),
  setLoading: (loading) => set({ isLoading: loading }),

  getTotalWords: () =>
    get().entries.reduce((sum, e) => sum + (e.word_count ?? 0), 0),

  getStreakDays: () => {
    const { entries } = get();
    if (!entries.length) return 0;
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i <= 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const hasEntry = entries.some((e) => {
        const d = new Date(e.created_at);
        d.setHours(0, 0, 0, 0);
        return d.getTime() === checkDate.getTime();
      });
      if (hasEntry) streak++;
      else if (i > 0) break;
    }
    return streak;
  },
}));

// ─── Auth Store ───────────────────────────────────────────────────────────────

interface AuthState {
  user: { id: string; email: string } | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  setUser: (user: AuthState['user']) => void;
  setProfile: (profile: UserProfile | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setProfile: (profile) => set({ profile }),
  logout: () => set({ user: null, profile: null, isAuthenticated: false }),
}));
