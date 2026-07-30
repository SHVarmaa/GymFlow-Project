import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MOCK_USERS } from '@/lib/mockData';
import type { User } from '@gymflow/shared';

export type DemoRole = 'admin' | 'trainer' | 'member';

const DEMO_USERS: Record<DemoRole, User> = MOCK_USERS;

interface AuthState {
  user: User | null;
  demoRole: DemoRole | null;
  isAuthenticated: boolean;
  selectRole: (role: DemoRole) => void;
  logout: () => void;
  // kept for compatibility with useAuth hook
  login: (email: string, password: string) => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  accessToken: string | null;
  refreshToken: () => Promise<string>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      demoRole: null,
      isAuthenticated: false,
      accessToken: null,

      selectRole: (role: DemoRole) => {
        set({
          demoRole: role,
          user: DEMO_USERS[role],
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({ user: null, demoRole: null, isAuthenticated: false, accessToken: null });
      },

      // Compatibility stubs — not used in demo mode
      login: async () => {
        // no-op in demo mode
      },

      updateUser: (partial) => {
        const current = get().user;
        if (current) set({ user: { ...current, ...partial } });
      },

      refreshToken: async () => {
        return '';
      },
    }),
    {
      name: 'gymflow-demo',
      partialize: (state) => ({
        demoRole: state.demoRole,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
