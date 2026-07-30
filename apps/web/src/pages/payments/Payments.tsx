import { useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { DollarSign, Plus, Download, Wallet } from 'lucide-react';
import { usePayments, usePaymentSummary, useRecordPayment } from '@/hooks/usePayments';
import { useMembers } from '@/hooks/useMembers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatCard } from '@/components/ui/StatCard';
import type { Payment, PaymentMethod } from '@gymflow/shared';

const PAYMENT_METHODS: PaymentMethod[] = ['CASH', 'CARD', 'UPI', 'NET_BANKING', 'WALLET'];

function RecordPaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const recordPayment = useRecordPayment();
  const { data: membersPage } = useMembers({ limit: 100, isActive: true });
  const [form, setForm] = useState({
    memberId: '',
    amount: '',
    method: 'CASH' as PaymentMethod,
    notes: '',
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    recordPayment.mutate(
      { ...form, amount: Number(form.amount) },
      { onSuccess: onClose }
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="Record payment" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Member</label>
          <select
            value={form.memberId}
            onChange={(e) => set('memberId', e.target.value)}
            required
            className="rounded-xl bg-surface-800 border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none"
          >
            <option value="">Select member…</option>
            {membersPage?.data.map((m) => (
              <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
            ))}
          </select>
        </div>
        <Input
          label="Amount (₹)"
          type="number"
          step="0.01"
          value={form.amount}
          onChange={(e) => set('amount', e.target.value)}
          required
          leftIcon={<span className="text-gray-400 text-sm font-medium">₹</span>}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Payment method</label>
          <div className="grid grid-cols-3 gap-2">
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => set('method', m)}
                className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                  form.method === m
                    ? 'bg-primary-500/20 text-primary-400 border-primary-500/40'
                    : 'bg-surface-800 text-gray-400 border-white/10 hover:border-white/20'
                }`}
              >
                {m.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        <Input
          label="Notes (optional)"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Add a note…"
        />
        <div className="flex gap-2 justify-end pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={recordPayment.isPending}>Record payment</Button>
        </div>
      </form>
    </Modal>
  );
}

function exportCSV(payments: Payment[]) {
  const headers = ['Date', 'Member ID', 'Amount', 'Method', 'Status', 'Reference'];
  const rows = payments.map((p) => [
    p.paidAt ? format(new Date(p.paidAt), 'yyyy-MM-dd') : '',
    p.memberId,
    p.amount,
    p.method,
    p.status,
    p.referenceId ?? '',
  ]);
  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `payments-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Payments() {
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = usePayments({ page, limit: 20 });
  const { data: summary, isLoading: summaryLoading } = usePaymentSummary();

  const columns: Column<Payment>[] = [
    {
      key: 'memberId',
      header: 'Member',
      render: (_, r) => {
        const m = (r as Payment & { member?: { firstName: string; lastName: string } }).member;
        return m ? (
          <div className="flex items-center gap-2.5">
            <Avatar firstName={m.firstName} lastName={m.lastName} size="sm" />
            <span className="font-medium text-white">{m.firstName} {m.lastName}</span>
          </div>
        ) : (
          <span className="text-gray-500">{r.memberId.slice(0, 8)}…</span>
        );
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      sortable: true,
      render: (_, r) => (
        <span className="font-semibold text-white">
          {r.currency === 'INR' ? '₹' : r.currency} {r.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (_, r) => (
        <span className="text-xs text-gray-400 bg-surface-800 px-2 py-0.5 rounded-full">
          {r.method.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (_, r) => <Badge status={r.status} dot />,
    },
    {
      key: 'paidAt',
      header: 'Date',
      sortable: true,
      render: (_, r) => (
        <span className="text-gray-400">
          {r.paidAt ? format(new Date(r.paidAt), 'MMM d, yyyy') : format(new Date(r.createdAt), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      key: 'referenceId',
      header: 'Reference',
      render: (_, r) => <span className="text-gray-500 font-mono text-xs">{r.referenceId ?? '—'}</span>,
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Payments</h1>
          <p className="text-sm text-gray-400 mt-0.5">Revenue ledger</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => exportCSV(data?.data ?? [])}
          >
            Export CSV
          </Button>
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
            Record payment
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Today's revenue"
          value={summary?.today ?? 0}
          icon={<DollarSign className="h-5 w-5" />}
          iconColor="green"
          loading={summaryLoading}
          prefix="₹"
          index={0}
        />
        <StatCard
          label="This month"
          value={summary?.month ?? 0}
          icon={<Wallet className="h-5 w-5" />}
          iconColor="blue"
          loading={summaryLoading}
          prefix="₹"
          index={1}
        />
        <StatCard
          label="This year"
          value={summary?.year ?? 0}
          icon={<DollarSign className="h-5 w-5" />}
          iconColor="purple"
          loading={summaryLoading}
          prefix="₹"
          index={2}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-surface-900 border border-white/8 p-5"
      >
        <h2 className="text-sm font-semibold text-white mb-4">Payment history</h2>
        <DataTable
          data={data?.data ?? []}
          columns={columns}
          loading={isLoading}
          total={data?.total}
          page={page}
          pageSize={20}
          onPageChange={setPage}
          keyExtractor={(r) => r.id}
          emptyMessage="No payments recorded yet"
        />
      </motion.div>

      <RecordPaymentModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
