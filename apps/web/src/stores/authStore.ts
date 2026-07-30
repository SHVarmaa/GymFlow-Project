import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';
import type { User } from '@gymflow/shared';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<string>;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        set({
          user: data.data.user,
          accessToken: data.data.accessToken,
          isAuthenticated: true,
        });
      },

      logout: () => {
        api.post('/auth/logout').catch(() => null);
        set({ user: null, accessToken: null, isAuthenticated: false });
      },

      refreshToken: async () => {
        const { data } = await api.post('/auth/refresh');
        const newToken: string = data.data.accessToken;
        set({ accessToken: newToken });
        if (data.data.user) set({ user: data.data.user });
        return newToken;
      },

      updateUser: (partial) => {
        const current = get().user;
        if (current) set({ user: { ...current, ...partial } });
      },
    }),
    {
      name: 'gymflow-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
