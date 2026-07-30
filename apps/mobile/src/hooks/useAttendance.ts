import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import api from '../lib/api';
import { AttendanceLog, ApiResponse, PaginatedResponse } from '@gymflow/shared';

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const attendanceKeys = {
  all: ['attendance'] as const,
  today: () => [...attendanceKeys.all, 'today'] as const,
  member: (memberId: string) => [...attendanceKeys.all, 'member', memberId] as const,
  branch: (branchId: string, date: string) =>
    [...attendanceKeys.all, 'branch', branchId, date] as const,
};

// ─── Fetch today's attendance for the current user ────────────────────────────
export function useTodayAttendance() {
  return useQuery({
    queryKey: attendanceKeys.today(),
    queryFn: async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      const { data } = await api.get<ApiResponse<AttendanceLog[]>>(
        `/attendance/my?date=${today}`,
      );
      return data.data ?? [];
    },
    staleTime: 1000 * 60, // 1 minute
    refetchOnWindowFocus: true,
  });
}

// ─── Fetch a member's attendance history ─────────────────────────────────────
export function useMemberAttendance(memberId: string) {
  return useQuery({
    queryKey: attendanceKeys.member(memberId),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedResponse<AttendanceLog>>>(
        `/attendance/member/${memberId}?limit=50`,
      );
      return data.data;
    },
    enabled: Boolean(memberId),
  });
}

// ─── Fetch branch attendance log (trainer/admin) ──────────────────────────────
export function useBranchAttendance(branchId: string, date?: string) {
  const targetDate = date ?? format(new Date(), 'yyyy-MM-dd');
  return useQuery({
    queryKey: attendanceKeys.branch(branchId, targetDate),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PaginatedResponse<AttendanceLog>>>(
        `/attendance/branch/${branchId}?date=${targetDate}&limit=100`,
      );
      return data.data;
    },
    enabled: Boolean(branchId),
    staleTime: 1000 * 30, // 30 seconds
  });
}

// ─── Check-In Mutation ────────────────────────────────────────────────────────
interface CheckInPayload {
  method: 'MANUAL' | 'QR';
  qrToken?: string;
  branchId?: string;
}

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CheckInPayload) => {
      const { data } = await api.post<ApiResponse<AttendanceLog>>('/attendance/check-in', payload);
      if (!data.success) throw new Error(data.message ?? 'Check-in failed');
      return data.data!;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.today() });
    },
  });
}

// ─── Check-Out Mutation ───────────────────────────────────────────────────────
export function useCheckOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { branchId?: string }) => {
      const { data } = await api.post<ApiResponse<AttendanceLog>>(
        '/attendance/check-out',
        payload,
      );
      if (!data.success) throw new Error(data.message ?? 'Check-out failed');
      return data.data!;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: attendanceKeys.today() });
    },
  });
}
