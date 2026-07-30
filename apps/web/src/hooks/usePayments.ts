import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import type { Payment, PaginatedResponse, PaginationParams, PaymentMethod } from '@gymflow/shared';

interface PaymentParams extends PaginationParams {
  status?: string;
  memberId?: string;
  startDate?: string;
  endDate?: string;
}

export function usePayments(params: PaymentParams = {}) {
  return useQuery({
    queryKey: ['payments', params],
    queryFn: async () => {
      const { data } = await api.get<{ data: PaginatedResponse<Payment> }>('/payments', {
        params,
      });
      return data.data;
    },
  });
}

export function usePaymentSummary(period: 'day' | 'month' | 'year' = 'month') {
  return useQuery({
    queryKey: ['payments', 'summary', period],
    queryFn: async () => {
      const { data } = await api.get<{
        data: { today: number; month: number; year: number };
      }>('/payments/summary', { params: { period } });
      return data.data;
    },
  });
}

export function useRecordPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      memberId: string;
      amount: number;
      method: PaymentMethod;
      subscriptionId?: string;
      notes?: string;
    }) => {
      const { data } = await api.post<{ data: Payment }>('/payments', input);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment recorded successfully');
    },
    onError: () => toast.error('Failed to record payment'),
  });
}

export function useRefundPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<{ data: Payment }>(`/payments/${id}/refund`);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] });
      toast.success('Payment refunded');
    },
    onError: () => toast.error('Failed to refund payment'),
  });
}
