import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import type {
  WorkoutSession,
  WorkoutTemplate,
  Exercise,
  PaginatedResponse,
  PaginationParams,
} from '@gymflow/shared';

export function useWorkoutSessions(params: PaginationParams = {}) {
  return useQuery({
    queryKey: ['workouts', 'sessions', params],
    queryFn: async () => {
      const { data } = await api.get<{ data: PaginatedResponse<WorkoutSession> }>(
        '/workouts/sessions',
        { params }
      );
      return data.data;
    },
  });
}

export function useWorkoutTemplates(params: PaginationParams = {}) {
  return useQuery({
    queryKey: ['workouts', 'templates', params],
    queryFn: async () => {
      const { data } = await api.get<{ data: WorkoutTemplate[] }>('/workouts/templates', {
        params,
      });
      return data.data;
    },
  });
}

export function useExercises(search?: string) {
  return useQuery({
    queryKey: ['exercises', search],
    queryFn: async () => {
      const { data } = await api.get<{ data: Exercise[] }>('/exercises', {
        params: { search },
      });
      return data.data;
    },
  });
}

export function useCreateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<WorkoutTemplate, 'id' | 'orgId'>) => {
      const { data } = await api.post<{ data: WorkoutTemplate }>('/workouts/templates', input);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts', 'templates'] });
      toast.success('Template created successfully');
    },
    onError: () => toast.error('Failed to create template'),
  });
}

export function useUpdateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...input }: Partial<WorkoutTemplate> & { id: string }) => {
      const { data } = await api.patch<{ data: WorkoutTemplate }>(
        `/workouts/templates/${id}`,
        input
      );
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts', 'templates'] });
      toast.success('Template updated');
    },
    onError: () => toast.error('Failed to update template'),
  });
}

export function useDeleteTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/workouts/templates/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts', 'templates'] });
      toast.success('Template deleted');
    },
    onError: () => toast.error('Failed to delete template'),
  });
}

export function useStartWorkout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { templateId?: string; branchId: string }) => {
      const { data } = await api.post<{ data: WorkoutSession }>('/workouts/sessions', input);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts', 'sessions'] });
      toast.success('Workout started');
    },
    onError: () => toast.error('Failed to start workout'),
  });
}

export function useCompleteWorkout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: Partial<WorkoutSession> & { id: string }) => {
      const { data } = await api.patch<{ data: WorkoutSession }>(
        `/workouts/sessions/${id}/complete`,
        input
      );
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['workouts', 'sessions'] });
      toast.success('Workout completed!');
    },
    onError: () => toast.error('Failed to complete workout'),
  });
}
