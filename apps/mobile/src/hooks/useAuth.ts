import { useCallback, useState } from 'react';
import { router } from 'expo-router';
import api from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import { User } from '@gymflow/shared';
import { ApiResponse } from '@gymflow/shared';

interface LoginPayload {
  email: string;
  password: string;
}

interface LoginResponseData {
  user: User;
  accessToken: string;
  refreshToken: string;
}

interface ForgotPasswordPayload {
  email: string;
}

export function useAuth() {
  const { user, isAuthenticated, jwtPayload, setAuth, clearAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(
    async (payload: LoginPayload) => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await api.post<ApiResponse<LoginResponseData>>('/auth/login', payload);
        if (!data.success || !data.data) {
          throw new Error(data.message ?? 'Login failed');
        }
        const { user: loggedUser, accessToken, refreshToken } = data.data;
        await setAuth(loggedUser, { accessToken, refreshToken });
        router.replace('/(tabs)');
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
              'An error occurred. Please try again.';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [setAuth],
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout').catch(() => null); // best-effort
    } finally {
      await clearAuth();
      router.replace('/(auth)/login');
    }
  }, [clearAuth]);

  const forgotPassword = useCallback(async (payload: ForgotPasswordPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.post<ApiResponse>('/auth/forgot-password', payload);
      if (!data.success) {
        throw new Error(data.message ?? 'Failed to send reset email');
      }
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
            'An error occurred. Please try again.';
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    user,
    isAuthenticated,
    jwtPayload,
    role: jwtPayload?.role,
    isLoading,
    error,
    login,
    logout,
    forgotPassword,
    clearError,
  };
}
