// Mock data hook — no API calls in demo mode
import { MOCK_ATTENDANCE_TODAY, MOCK_ATTENDANCE_HISTORY } from '@/lib/mockData';
import type { AttendanceLog } from '@gymflow/shared';

interface AttendanceParams {
  date?: string;
  memberId?: string;
  page?: number;
  limit?: number;
}

export function useAttendance(params: AttendanceParams = {}) {
  let data: AttendanceLog[] = MOCK_ATTENDANCE_HISTORY;

  if (params.memberId) {
    data = data.filter((l) => l.memberId === params.memberId);
  }
  if (params.date) {
    data = data.filter((l) => l.timestamp.startsWith(params.date!.slice(0, 10)));
  }

  const total = data.length;
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const paged = data.slice((page - 1) * limit, page * limit);

  return {
    data: { data: paged, total, page, pageSize: limit },
    isLoading: false,
    error: null,
  };
}

export function useTodayAttendance(_branchId?: string) {
  return {
    data: MOCK_ATTENDANCE_TODAY,
    isLoading: false,
    error: null,
    refetch: () => {},
  };
}

export function useCheckIn() {
  return {
    mutate: (_memberId: string, _opts?: unknown) => {},
    isPending: false,
  };
}

export function useCheckOut() {
  return {
    mutate: (_memberId: string) => {},
    isPending: false,
  };
}
