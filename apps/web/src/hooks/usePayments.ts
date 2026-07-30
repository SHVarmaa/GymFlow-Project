// Mock data hook — no API calls in demo mode
import { MOCK_PAYMENTS, MOCK_PAYMENT_STATS } from '@/lib/mockData';
import type { Payment, PaymentMethod } from '@gymflow/shared';

interface PaymentParams {
  page?: number;
  limit?: number;
  status?: string;
  memberId?: string;
}

export function usePayments(params: PaymentParams = {}) {
  let data = [...MOCK_PAYMENTS] as Payment[];
  if (params.status) data = data.filter((p) => p.status === params.status);
  if (params.memberId) data = data.filter((p) => p.memberId === params.memberId);
  const total = data.length;
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const paged = data.slice((page - 1) * limit, page * limit);
  return { data: { data: paged, total, page, pageSize: limit }, isLoading: false, error: null };
}

export function usePaymentSummary(_period?: string) {
  return { data: MOCK_PAYMENT_STATS, isLoading: false, error: null };
}

export function useRecordPayment() {
  return {
    mutate: (
      _input: { memberId: string; amount: number; method: PaymentMethod; notes?: string },
      opts?: { onSuccess?: () => void }
    ) => {
      opts?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useRefundPayment() {
  return {
    mutate: (_id: string) => {},
    isPending: false,
  };
}
