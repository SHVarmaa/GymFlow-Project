// Mock data hook — no API calls in demo mode
import { MOCK_PLANS, MOCK_SUBSCRIPTIONS } from '@/lib/mockData';
import { differenceInDays } from 'date-fns';
import type { MemberSubscription, SubscriptionPlan } from '@gymflow/shared';

export function useSubscriptionPlans() {
  return { data: MOCK_PLANS as SubscriptionPlan[], isLoading: false, error: null };
}

interface SubParams {
  page?: number;
  limit?: number;
  status?: string;
}

export function useSubscriptions(params: SubParams = {}) {
  let data = [...MOCK_SUBSCRIPTIONS] as MemberSubscription[];
  if (params.status) {
    data = data.filter((s) => s.status === params.status);
  }
  const total = data.length;
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const paged = data.slice((page - 1) * limit, page * limit);
  return { data: { data: paged, total, page, pageSize: limit }, isLoading: false, error: null };
}

export function useMemberSubscription(memberId: string) {
  const data = MOCK_SUBSCRIPTIONS.filter((s) => s.memberId === memberId) as MemberSubscription[];
  return { data, isLoading: false, error: null };
}

export function useCreateSubscriptionPlan() {
  return {
    mutate: (_input: unknown, opts?: { onSuccess?: () => void }) => {
      opts?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useSubscribeMember() {
  return {
    mutate: (_input: unknown, opts?: { onSuccess?: () => void }) => {
      opts?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useExpiringSubscriptions(days = 7) {
  const expiring = MOCK_SUBSCRIPTIONS.filter((s) => {
    const daysLeft = differenceInDays(new Date(s.endDate), new Date());
    return s.status === 'ACTIVE' && daysLeft >= 0 && daysLeft <= days;
  }) as MemberSubscription[];
  return { data: expiring, isLoading: false, error: null };
}
