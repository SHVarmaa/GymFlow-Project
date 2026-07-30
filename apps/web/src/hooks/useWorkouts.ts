// Mock data hook — no API calls in demo mode
import { MOCK_WORKOUT_SESSIONS, MOCK_TEMPLATES, MOCK_EXERCISES } from '@/lib/mockData';
import type { WorkoutSession } from '@gymflow/shared';

interface SessionParams {
  page?: number;
  limit?: number;
}

interface TemplateParams {
  search?: string;
  page?: number;
  limit?: number;
}

export function useWorkoutSessions(params: SessionParams = {}) {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const total = MOCK_WORKOUT_SESSIONS.length;
  const data = MOCK_WORKOUT_SESSIONS.slice((page - 1) * limit, page * limit);
  return { data: { data, total, page, pageSize: limit }, isLoading: false, error: null };
}

export function useWorkoutTemplates(params: TemplateParams = {}) {
  let data = [...MOCK_TEMPLATES];
  if (params.search) {
    const q = params.search.toLowerCase();
    data = data.filter((t) => t.name.toLowerCase().includes(q));
  }
  return { data, isLoading: false, error: null };
}

export function useExercises(search?: string) {
  let data = [...MOCK_EXERCISES];
  if (search) {
    const q = search.toLowerCase();
    data = data.filter((e) => e.name.toLowerCase().includes(q));
  }
  return { data, isLoading: false, error: null };
}

export function useCreateTemplate() {
  return {
    mutate: (_input: unknown, opts?: { onSuccess?: () => void }) => {
      opts?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useUpdateTemplate() {
  return {
    mutate: (_input: unknown, opts?: { onSuccess?: () => void }) => {
      opts?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useDeleteTemplate() {
  return {
    mutate: (_id: string) => {},
    isPending: false,
  };
}

export function useStartWorkout() {
  return {
    mutate: (
      _input: { templateId?: string; branchId: string },
      opts?: { onSuccess?: (session: WorkoutSession) => void }
    ) => {
      const session: WorkoutSession = {
        id: `ws-live-${Date.now()}`,
        memberId: '3',
        templateId: _input.templateId,
        startedAt: new Date().toISOString(),
        completedAt: undefined,
        durationMinutes: undefined,
        caloriesBurned: undefined,
        exercises: [],
        notes: undefined,
      } as unknown as WorkoutSession;
      opts?.onSuccess?.(session);
    },
    isPending: false,
  };
}

export function useCompleteWorkout() {
  return {
    mutate: (_input: unknown, opts?: { onSuccess?: () => void }) => {
      opts?.onSuccess?.();
    },
    isPending: false,
  };
}
