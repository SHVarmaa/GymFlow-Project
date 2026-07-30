import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import type {
  MemberSubscription,
  SubscriptionPlan,
  PaginatedResponse,
  PaginationParams,
} from '@gymflow/shared';

export function useSubscriptionPlans() {
  return useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async () => {
      const { data } = await api.get<{ data: SubscriptionPlan[] }>('/subscriptions/plans');
      return data.data;
    },
  });
}

export function useSubscriptions(params: PaginationParams & { status?: string } = {}) {
  return useQuery({
    queryKey: ['subscriptions', params],
    queryFn: async () => {
      const { data } = await api.get<{ data: PaginatedResponse<MemberSubscription> }>(
        '/subscriptions',
        { params }
      );
      return data.data;
    },
  });
}

export function useMemberSubscription(memberId: string) {
  return useQuery({
    queryKey: ['subscriptions', 'member', memberId],
    queryFn: async () => {
      const { data } = await api.get<{ data: MemberSubscription[] }>(
        `/subscriptions/member/${memberId}`
      );
      return data.data;
    },
    enabled: !!memberId,
  });
}

export function useCreateSubscriptionPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<SubscriptionPlan, 'id' | 'orgId'>) => {
      const { data } = await api.post<{ data: SubscriptionPlan }>('/subscriptions/plans', input);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscription-plans'] });
      toast.success('Plan created successfully');
    },
    onError: () => toast.error('Failed to create plan'),
  });
}

export function useSubscribeMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      memberId: string;
      planId: string;
      startDate: string;
      autoRenew?: boolean;
    }) => {
      const { data } = await api.post<{ data: MemberSubscription }>('/subscriptions', input);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscriptions'] });
      toast.success('Member subscribed successfully');
    },
    onError: () => toast.error('Failed to subscribe member'),
  });
}

export function useExpiringSubscriptions(days = 7) {
  return useQuery({
    queryKey: ['subscriptions', 'expiring', days],
    queryFn: async () => {
      const { data } = await api.get<{ data: MemberSubscription[] }>('/subscriptions/expiring', {
        params: { days },
      });
      return data.data;
    },
  });
}
