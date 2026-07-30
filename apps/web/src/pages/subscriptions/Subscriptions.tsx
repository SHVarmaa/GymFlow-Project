import { useState } from 'react';
import { motion } from 'framer-motion';
import { format, differenceInDays } from 'date-fns';
import { Plus, AlertTriangle, Check } from 'lucide-react';
import { useSubscriptionPlans, useSubscriptions, useExpiringSubscriptions } from '@/hooks/useSubscriptions';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { DataTable, type Column } from '@/components/ui/DataTable';
import type { MemberSubscription, SubscriptionPlan } from '@gymflow/shared';

function PlanCard({ plan, onSubscribe }: { plan: SubscriptionPlan; onSubscribe: (planId: string) => void }) {
  const durationLabel =
    plan.durationDays <= 31 ? 'Monthly' : plan.durationDays <= 95 ? 'Quarterly' : 'Annual';
  const accentColor =
    plan.durationDays <= 31 ? 'border-blue-200 bg-blue-50/50' :
    plan.durationDays <= 95 ? 'border-purple-200 bg-purple-50/50' :
    'border-amber-200 bg-amber-50/50';
  const pillColor =
    plan.durationDays <= 31 ? 'bg-blue-100 text-blue-700' :
    plan.durationDays <= 95 ? 'bg-purple-100 text-purple-700' :
    'bg-amber-100 text-amber-700';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border-2 ${accentColor} bg-white p-5 hover:shadow-md transition-all`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${pillColor}`}>
          {durationLabel}
        </span>
        {!plan.isActive && <span className="text-xs text-gray-400">Inactive</span>}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-1">{plan.name}</h3>
      <div className="text-3xl font-bold text-gray-900 mb-1">
        ₹{plan.price.toLocaleString()}
        <span className="text-sm font-normal text-gray-400 ml-1">/{plan.durationDays}d</span>
      </div>
      {plan.features.length > 0 && (
        <ul className="space-y-1.5 my-4">
          {plan.features.map((f) => (
            <li key={f} className="flex items-center gap-2.5 text-sm text-gray-600">
              <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              {f}
            </li>
          ))}
        </ul>
      )}
      <Button className="w-full mt-3" variant="secondary" size="sm" onClick={() => onSubscribe(plan.id)} disabled={!plan.isActive}>
        Subscribe member
      </Button>
    </motion.div>
  );
}

function SubscribeMemberModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Subscribe member" size="md">
      <p className="text-sm text-gray-500 mb-4">
        In the live version, this creates a real subscription linked to a member and payment.
      </p>
      <div className="space-y-3">
        <Input label="Member" placeholder="Select a member…" />
        <Input label="Plan" placeholder="Select a plan…" />
        <Input label="Start date" type="date" defaultValue={format(new Date(), 'yyyy-MM-dd')} />
      </div>
      <div className="flex gap-2 justify-end pt-4">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={onClose}>Subscribe (demo)</Button>
      </div>
    </Modal>
  );
}

export default function Subscriptions() {
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { data: plans } = useSubscriptionPlans();
  const { data: subscriptions } = useSubscriptions({ page, limit: 20 });
  const { data: expiring } = useExpiringSubscriptions(7);

  const columns: Column<MemberSubscription>[] = [
    {
      key: 'memberId', header: 'Member',
      render: (_, r) => {
        const sub = r as MemberSubscription & { member?: { firstName: string; lastName: string; photoUrl?: string } };
        return (
          <div className="flex items-center gap-2.5">
            <Avatar firstName={sub.member?.firstName} lastName={sub.member?.lastName} size="sm" />
            <span className="font-semibold text-gray-900">{sub.member?.firstName} {sub.member?.lastName}</span>
          </div>
        );
      },
    },
    { key: 'plan', header: 'Plan', render: (_, r) => <span className="text-gray-600 font-medium">{r.plan?.name ?? '—'}</span> },
    { key: 'startDate', header: 'Start', render: (_, r) => <span className="text-gray-500">{format(new Date(r.startDate), 'MMM d, yyyy')}</span> },
    {
      key: 'endDate', header: 'Expires', sortable: true,
      render: (_, r) => {
        const days = differenceInDays(new Date(r.endDate), new Date());
        return (
          <span className={days >= 0 && days < 7 ? 'text-amber-600 font-semibold' : 'text-gray-500'}>
            {format(new Date(r.endDate), 'MMM d, yyyy')}
            {days >= 0 && days < 30 && <span className="ml-1.5 text-xs">({days}d left)</span>}
          </span>
        );
      },
    },
    { key: 'status', header: 'Status', render: (_, r) => <Badge status={r.status} dot /> },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Subscriptions</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage membership plans and subscriptions</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setSubModalOpen(true)}>
          Subscribe member
        </Button>
      </div>

      {(expiring ?? []).length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800">
            <strong>{expiring?.length}</strong> subscription{(expiring?.length ?? 0) !== 1 ? 's' : ''} expiring within 7 days.
          </p>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Available plans</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(plans ?? []).map((plan) => (
            <PlanCard key={plan.id} plan={plan} onSubscribe={() => setSubModalOpen(true)} />
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Active subscriptions</h2>
        <DataTable
          data={subscriptions?.data ?? []}
          columns={columns}
          total={subscriptions?.total}
          page={page}
          pageSize={20}
          onPageChange={setPage}
          keyExtractor={(r) => r.id}
          emptyMessage="No subscriptions found"
        />
      </div>

      <SubscribeMemberModal open={subModalOpen} onClose={() => setSubModalOpen(false)} />
    </div>
  );
}
