import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import type { AttendanceLog, PaginatedResponse, PaginationParams } from '@gymflow/shared';

interface AttendanceParams extends PaginationParams {
  date?: string;
  memberId?: string;
}

export function useAttendance(params: AttendanceParams = {}) {
  return useQuery({
    queryKey: ['attendance', params],
    queryFn: async () => {
      const { data } = await api.get<{ data: PaginatedResponse<AttendanceLog> }>('/attendance', {
        params,
      });
      return data.data;
    },
  });
}

export function useTodayAttendance(branchId?: string) {
  const today = format(new Date(), 'yyyy-MM-dd');
  return useQuery({
    queryKey: ['attendance', 'today', today, branchId],
    queryFn: async () => {
      const { data } = await api.get<{ data: AttendanceLog[] }>('/attendance/today', {
        params: { branchId },
      });
      return data.data;
    },
    refetchInterval: 30_000,
  });
}

export function useCheckIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (memberId: string) => {
      const { data } = await api.post<{ data: AttendanceLog }>('/attendance/check-in', {
        memberId,
      });
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Member checked in successfully');
    },
    onError: () => toast.error('Failed to check in member'),
  });
}

export function useCheckOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (memberId: string) => {
      const { data } = await api.post<{ data: AttendanceLog }>('/attendance/check-out', {
        memberId,
      });
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Member checked out successfully');
    },
    onError: () => toast.error('Failed to check out member'),
  });
}
