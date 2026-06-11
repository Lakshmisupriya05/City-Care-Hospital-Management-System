import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../lib/api';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ mfaRequired?: boolean; userId?: string }>;
  logout: () => Promise<void>;
  loadProfile: () => Promise<void>;
  setTokens: (access: string, refresh: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      loading: false,

      setTokens: (access, refresh) => {
        localStorage.setItem('hms_access_token', access);
        localStorage.setItem('hms_refresh_token', refresh);
        set({ isAuthenticated: true });
      },

      login: async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        const payload = data.data;
        if (payload.mfaRequired) return { mfaRequired: true, userId: payload.userId };
        get().setTokens(payload.accessToken, payload.refreshToken);
        await get().loadProfile();
        return {};
      },

      loadProfile: async () => {
        try {
          const { data } = await api.get('/auth/me');
          set({ user: data.data, isAuthenticated: true });
        } catch { set({ user: null, isAuthenticated: false }); }
      },

      logout: async () => {
        try { await api.post('/auth/logout'); } catch {}
        localStorage.removeItem('hms_access_token');
        localStorage.removeItem('hms_refresh_token');
        set({ user: null, isAuthenticated: false });
      },
    }),
    { name: 'hms-auth', partialize: s => ({ isAuthenticated: s.isAuthenticated }) }
  )
);
