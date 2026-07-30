import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import type { User, PaginatedResponse, PaginationParams } from '@gymflow/shared';

interface MemberParams extends PaginationParams {
  role?: string;
  isActive?: boolean;
}

type CreateMemberInput = Omit<User, 'id' | 'orgId' | 'joinedAt' | 'isActive'> & {
  password: string;
  branchId: string;
};

export function useMembers(params: MemberParams = {}) {
  return useQuery({
    queryKey: ['members', params],
    queryFn: async () => {
      const { data } = await api.get<{ data: PaginatedResponse<User> }>('/members', { params });
      return data.data;
    },
  });
}

export function useMember(id: string) {
  return useQuery({
    queryKey: ['members', id],
    queryFn: async () => {
      const { data } = await api.get<{ data: User }>(`/members/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
}

export function useCreateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateMemberInput) => {
      const { data } = await api.post<{ data: User }>('/members', input);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['members'] });
      toast.success('Member created successfully');
    },
    onError: () => toast.error('Failed to create member'),
  });
}

export function useUpdateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...input }: Partial<User> & { id: string }) => {
      const { data } = await api.patch<{ data: User }>(`/members/${id}`, input);
      return data.data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['members'] });
      qc.invalidateQueries({ queryKey: ['members', vars.id] });
      toast.success('Member updated successfully');
    },
    onError: () => toast.error('Failed to update member'),
  });
}

export function useDeactivateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/members/${id}/deactivate`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['members'] });
      toast.success('Member deactivated');
    },
    onError: () => toast.error('Failed to deactivate member'),
  });
}
