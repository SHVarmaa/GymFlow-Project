import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import {
  WorkoutSession,
  WorkoutTemplate,
  WorkoutExercise,
  ApiResponse,
  PaginatedResponse,
} from '@gymflow/shared';

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const workoutKeys = {
  all: ['workout'] as const,
  sessions: () => [...workoutKeys.all, 'sessions'] as const,
  session: (id: string) => [...workoutKeys.sessions(), id] as const,
  recentSessions: () => [...workoutKeys.sessions(), 'recent'] as const,
  templates: () => [...workoutKeys.all, 'templates'] as const,
  template: (id: string) => [...workoutKeys.templates(), id] as const,
  activeSession: () => [...workoutKeys.all, 'active'] as const,
};

// ─── Templates ────────────────────────────────────────────────────────────────
export function useWorkoutTemplates() {
  return useQuery({
    queryKey: workoutKeys.templates(),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedResponse<WorkoutTemplate>>>(
        '/workouts/templates?limit=50',
      );
      return data.data?.data ?? [];
    },
  });
}

export function useWorkoutTemplate(id: string) {
  return useQuery({
    queryKey: workoutKeys.template(id),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<WorkoutTemplate>>(`/workouts/templates/${id}`);
      return data.data!;
    },
    enabled: Boolean(id),
  });
}

// ─── Recent Sessions ──────────────────────────────────────────────────────────
export function useRecentSessions(limit = 7) {
  return useQuery({
    queryKey: workoutKeys.recentSessions(),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedResponse<WorkoutSession>>>(
        `/workouts/sessions?limit=${limit}&sortBy=startedAt&sortOrder=desc`,
      );
      return data.data?.data ?? [];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useWorkoutSession(id: string) {
  return useQuery({
    queryKey: workoutKeys.session(id),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<WorkoutSession>>(`/workouts/sessions/${id}`);
      return data.data!;
    },
    enabled: Boolean(id),
  });
}

// ─── Active Session ───────────────────────────────────────────────────────────
export function useActiveSession() {
  return useQuery({
    queryKey: workoutKeys.activeSession(),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<WorkoutSession | null>>(
        '/workouts/sessions/active',
      );
      return data.data ?? null;
    },
    refetchInterval: 30_000, // Poll every 30 s
  });
}

// ─── Start Session ────────────────────────────────────────────────────────────
interface StartSessionPayload {
  templateId?: string;
  branchId: string;
}

export function useStartWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: StartSessionPayload) => {
      const { data } = await api.post<ApiResponse<WorkoutSession>>(
        '/workouts/sessions/start',
        payload,
      );
      if (!data.success) throw new Error(data.message ?? 'Failed to start workout');
      return data.data!;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workoutKeys.activeSession() });
      void queryClient.invalidateQueries({ queryKey: workoutKeys.recentSessions() });
    },
  });
}

// ─── Update Session (log sets) ────────────────────────────────────────────────
interface UpdateSessionPayload {
  sessionId: string;
  exercises: WorkoutExercise[];
  notes?: string;
}

export function useUpdateWorkoutSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ sessionId, ...payload }: UpdateSessionPayload) => {
      const { data } = await api.patch<ApiResponse<WorkoutSession>>(
        `/workouts/sessions/${sessionId}`,
        payload,
      );
      if (!data.success) throw new Error(data.message ?? 'Failed to update session');
      return data.data!;
    },
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: workoutKeys.session(variables.sessionId) });
    },
  });
}

// ─── Finish Session ───────────────────────────────────────────────────────────
interface FinishSessionPayload {
  sessionId: string;
  notes?: string;
  caloriesBurned?: number;
}

export function useFinishWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ sessionId, ...payload }: FinishSessionPayload) => {
      const { data } = await api.post<ApiResponse<WorkoutSession>>(
        `/workouts/sessions/${sessionId}/finish`,
        payload,
      );
      if (!data.success) throw new Error(data.message ?? 'Failed to finish workout');
      return data.data!;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workoutKeys.activeSession() });
      void queryClient.invalidateQueries({ queryKey: workoutKeys.recentSessions() });
    },
  });
}
