import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { User, JWTPayload } from '@gymflow/shared';
import { TOKEN_KEY, REFRESH_TOKEN_KEY } from '../lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  jwtPayload: JWTPayload | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setAuth: (user: User, tokens: AuthTokens) => Promise<void>;
  clearAuth: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  loadFromStorage: () => Promise<void>;
  setLoading: (loading: boolean) => void;
}

// ─── JWT Decode (lightweight, no library needed) ─────────────────────────────
function decodeJWT(token: string): JWTPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    // atob works in React Native's Hermes engine
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded) as JWTPayload;
  } catch {
    return null;
  }
}

// ─── Store ────────────────────────────────────────────────────────────────────
const USER_KEY = 'gymflow_user';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  tokens: null,
  jwtPayload: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: async (user, tokens) => {
    const jwtPayload = decodeJWT(tokens.accessToken);
    await SecureStore.setItemAsync(TOKEN_KEY, tokens.accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    set({ user, tokens, jwtPayload, isAuthenticated: true });
  },

  clearAuth: async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    set({ user: null, tokens: null, jwtPayload: null, isAuthenticated: false });
  },

  updateUser: (partial) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...partial };
    set({ user: updated });
    SecureStore.setItemAsync(USER_KEY, JSON.stringify(updated)).catch(() => null);
  },

  loadFromStorage: async () => {
    set({ isLoading: true });
    try {
      const [accessToken, refreshToken, userJson] = await Promise.all([
        SecureStore.getItemAsync(TOKEN_KEY),
        SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.getItemAsync(USER_KEY),
      ]);

      if (accessToken && refreshToken && userJson) {
        const user = JSON.parse(userJson) as User;
        const jwtPayload = decodeJWT(accessToken);

        // Check if token is expired
        if (jwtPayload?.exp && jwtPayload.exp * 1000 < Date.now()) {
          // Token expired — still set; the interceptor will refresh
          set({
            user,
            tokens: { accessToken, refreshToken },
            jwtPayload,
            isAuthenticated: true,
          });
        } else {
          set({
            user,
            tokens: { accessToken, refreshToken },
            jwtPayload,
            isAuthenticated: true,
          });
        }
      }
    } catch {
      // Corrupted storage — clear everything
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } finally {
      set({ isLoading: false });
    }
  },

  setLoading: (loading) => set({ isLoading: loading }),
}));
