// Mock data hook — no API calls in demo mode
import { MOCK_MEMBERS } from '@/lib/mockData';
import type { User } from '@gymflow/shared';

interface MemberParams {
  role?: string;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export function useMembers(params: MemberParams = {}) {
  let filtered = [...MOCK_MEMBERS];

  if (params.isActive !== undefined) {
    filtered = filtered.filter((m) => m.isActive === params.isActive);
  }
  if (params.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (m) =>
        m.firstName.toLowerCase().includes(q) ||
        m.lastName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
    );
  }

  const total = filtered.length;
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const data = filtered.slice((page - 1) * limit, page * limit);

  return {
    data: { data, total, page, pageSize: limit },
    isLoading: false,
    error: null,
  };
}

export function useMember(id: string) {
  const member = MOCK_MEMBERS.find((m) => m.id === id) ?? MOCK_MEMBERS[0];
  return { data: member as User, isLoading: false, error: null };
}

export function useCreateMember() {
  return {
    mutate: (_input: unknown, opts?: { onSuccess?: () => void }) => {
      opts?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useUpdateMember() {
  return {
    mutate: (_input: unknown, opts?: { onSuccess?: () => void }) => {
      opts?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useDeactivateMember() {
  return {
    mutate: (_id: string) => {},
    isPending: false,
  };
}
