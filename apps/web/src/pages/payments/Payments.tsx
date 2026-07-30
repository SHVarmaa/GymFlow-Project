import { useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { IndianRupee, Plus, Download, Wallet } from 'lucide-react';
import { usePayments, usePaymentSummary } from '@/hooks/usePayments';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatCard } from '@/components/ui/StatCard';
import { MOCK_PAYMENTS } from '@/lib/mockData';
import type { Payment } from '@gymflow/shared';

function RecordPaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const methods = ['CASH', 'UPI', 'CARD', 'NET_BANKING', 'WALLET'] as const;
  const [method, setMethod] = useState<(typeof methods)[number]>('UPI');

  return (
    <Modal open={open} onClose={onClose} title="Record payment" size="md">
      <div className="space-y-4">
        <Input label="Member" placeholder="Select member…" />
        <Input label="Amount (₹)" type="number" leftIcon={<span className="text-sm font-semibold text-gray-400">₹</span>} placeholder="0" />
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">Payment method</label>
          <div className="grid grid-cols-3 gap-2">
            {methods.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  method === m ? 'bg-blue-600 text-white border-blue-600' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300'
                }`}
              >
                {m.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        <Input label="Notes (optional)" placeholder="Add a note…" />
        <div className="flex gap-2 justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={onClose}>Record payment (demo)</Button>
        </div>
      </div>
    </Modal>
  );
}

function exportCSV(payments: typeof MOCK_PAYMENTS) {
  const headers = ['Date', 'Member', 'Amount', 'Method', 'Status', 'Reference'];
  const rows = payments.map((p) => [
    p.paidAt ? format(new Date(p.paidAt), 'yyyy-MM-dd') : '',
    `${p.member.firstName} ${p.member.lastName}`,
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

  const { data } = usePayments({ page, limit: 20 });
  const { data: summary } = usePaymentSummary();

  const columns: Column<Payment>[] = [
    {
      key: 'memberId', header: 'Member',
      render: (_, r) => {
        const p = r as Payment & { member?: { firstName: string; lastName: string } };
        return p.member ? (
          <div className="flex items-center gap-2.5">
            <Avatar firstName={p.member.firstName} lastName={p.member.lastName} size="sm" />
            <span className="font-semibold text-gray-900">{p.member.firstName} {p.member.lastName}</span>
          </div>
        ) : (
          <span className="text-gray-400">{r.memberId.slice(0, 8)}…</span>
        );
      },
    },
    {
      key: 'amount', header: 'Amount', sortable: true,
      render: (_, r) => (
        <span className="font-bold text-gray-900">₹{r.amount.toLocaleString()}</span>
      ),
    },
    {
      key: 'method', header: 'Method',
      render: (_, r) => (
        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
          {r.method.replace('_', ' ')}
        </span>
      ),
    },
    { key: 'status', header: 'Status', render: (_, r) => <Badge status={r.status} dot /> },
    {
      key: 'paidAt', header: 'Date', sortable: true,
      render: (_, r) => (
        <span className="text-gray-500">
          {r.paidAt ? format(new Date(r.paidAt), 'MMM d, yyyy') : format(new Date(r.createdAt), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      key: 'referenceId', header: 'Reference',
      render: (_, r) => <span className="text-gray-400 font-mono text-xs">{r.referenceId ?? '—'}</span>,
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Payments</h1>
          <p className="text-sm text-gray-500 mt-0.5">Revenue ledger</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" leftIcon={<Download className="h-4 w-4" />} onClick={() => exportCSV(MOCK_PAYMENTS)}>
            Export CSV
          </Button>
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
            Record payment
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Today's revenue" value={summary?.today ?? 0} icon={<IndianRupee className="h-5 w-5" />} iconColor="green" prefix="₹" index={0} />
        <StatCard label="This month" value={summary?.month ?? 0} icon={<Wallet className="h-5 w-5" />} iconColor="blue" prefix="₹" index={1} />
        <StatCard label="This year" value={summary?.year ?? 0} icon={<IndianRupee className="h-5 w-5" />} iconColor="purple" prefix="₹" index={2} />
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
      >
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Payment history</h2>
        <DataTable
          data={data?.data ?? []}
          columns={columns}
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
