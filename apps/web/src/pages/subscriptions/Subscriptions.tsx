import { useState } from 'react';
import { motion } from 'framer-motion';
import { format, differenceInDays } from 'date-fns';
import { Plus, CreditCard, AlertTriangle, Check } from 'lucide-react';
import {
  useSubscriptionPlans,
  useSubscriptions,
  useSubscribeMember,
  useCreateSubscriptionPlan,
  useExpiringSubscriptions,
} from '@/hooks/useSubscriptions';
import { useMembers } from '@/hooks/useMembers';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { DataTable, type Column } from '@/components/ui/DataTable';
import type { MemberSubscription, SubscriptionPlan } from '@gymflow/shared';

function PlanCard({ plan, onSubscribe }: { plan: SubscriptionPlan; onSubscribe: (planId: string) => void }) {
  const durationLabel =
    plan.durationDays <= 31 ? 'Monthly' : plan.durationDays <= 95 ? 'Quarterly' : 'Annual';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-surface-900 border border-white/8 p-5 hover:border-primary-500/30 transition-all group"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded-full">{durationLabel}</span>
        {!plan.isActive && <span className="text-xs text-gray-500">Inactive</span>}
      </div>
      <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
      <div className="text-2xl font-bold text-white mb-1">
        ₹{plan.price.toLocaleString()}
        <span className="text-sm font-normal text-gray-500 ml-1">/{plan.durationDays}d</span>
      </div>
      {plan.features.length > 0 && (
        <ul className="space-y-1 my-4">
          {plan.features.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
              <Check className="h-3.5 w-3.5 text-accent-400 shrink-0" />
              {f}
            </li>
          ))}
        </ul>
      )}
      <Button
        className="w-full mt-3"
        variant="secondary"
        size="sm"
        onClick={() => onSubscribe(plan.id)}
        disabled={!plan.isActive}
      >
        Subscribe member
      </Button>
    </motion.div>
  );
}

function SubscribeMemberModal({ open, onClose, defaultPlanId }: { open: boolean; onClose: () => void; defaultPlanId?: string }) {
  const subscribeMember = useSubscribeMember();
  const { data: plans } = useSubscriptionPlans();
  const { data: membersPage } = useMembers({ limit: 100, isActive: true });
  const [memberId, setMemberId] = useState('');
  const [planId, setPlanId] = useState(defaultPlanId ?? '');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [autoRenew, setAutoRenew] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    subscribeMember.mutate({ memberId, planId, startDate, autoRenew }, { onSuccess: onClose });
  };

  return (
    <Modal open={open} onClose={onClose} title="Subscribe member" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Member</label>
          <select
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            required
            className="rounded-xl bg-surface-800 border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none"
          >
            <option value="">Select member…</option>
            {membersPage?.data.map((m) => (
              <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Plan</label>
          <select
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            required
            className="rounded-xl bg-surface-800 border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none"
          >
            <option value="">Select plan…</option>
            {plans?.filter((p) => p.isActive).map((p) => (
              <option key={p.id} value={p.id}>{p.name} — ₹{p.price}</option>
            ))}
          </select>
        </div>
        <Input label="Start date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={autoRenew} onChange={(e) => setAutoRenew(e.target.checked)} className="rounded" />
          <span className="text-sm text-gray-300">Auto-renew</span>
        </label>
        <div className="flex gap-2 justify-end pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={subscribeMember.isPending}>Subscribe</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Subscriptions() {
  const [subModal, setSubModal] = useState<{ open: boolean; planId?: string }>({ open: false });
  const [page, setPage] = useState(1);

  const { data: plans, isLoading: plansLoading } = useSubscriptionPlans();
  const { data: subscriptions, isLoading: subsLoading } = useSubscriptions({ page, limit: 20 });
  const { data: expiring } = useExpiringSubscriptions(7);

  const columns: Column<MemberSubscription>[] = [
    {
      key: 'memberId',
      header: 'Member',
      render: (_, r) => {
        const m = (r as MemberSubscription & { member?: { firstName: string; lastName: string; photoUrl?: string } }).member;
        return (
          <div className="flex items-center gap-2.5">
            <Avatar firstName={m?.firstName} lastName={m?.lastName} size="sm" />
            <span className="font-medium text-white">{m?.firstName} {m?.lastName}</span>
          </div>
        );
      },
    },
    { key: 'plan', header: 'Plan', render: (_, r) => <span className="text-gray-300">{r.plan?.name ?? '—'}</span> },
    { key: 'startDate', header: 'Start', render: (_, r) => <span className="text-gray-400">{format(new Date(r.startDate), 'MMM d, yyyy')}</span> },
    {
      key: 'endDate',
      header: 'Expires',
      sortable: true,
      render: (_, r) => {
        const days = differenceInDays(new Date(r.endDate), new Date());
        return (
          <span className={days < 7 ? 'text-orange-400 font-medium' : 'text-gray-400'}>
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
          <h1 className="text-xl font-bold text-white">Subscriptions</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage membership plans and subscriptions</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setSubModal({ open: true })}>
          Subscribe member
        </Button>
      </div>

      {expiring && expiring.length > 0 && (
        <div className="rounded-2xl bg-orange-500/5 border border-orange-500/20 p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-400 shrink-0" />
          <p className="text-sm text-orange-300">
            <strong>{expiring.length}</strong> subscription{expiring.length !== 1 ? 's' : ''} expiring within the next 7 days.
          </p>
          <button className="ml-auto text-xs text-orange-400 hover:text-orange-300 font-medium transition-colors">
            View all
          </button>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-white mb-3">Available plans</h2>
        {plansLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-surface-900 border border-white/8 p-5 h-48 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans?.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                onSubscribe={(planId) => setSubModal({ open: true, planId })}
              />
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-surface-900 border border-white/8 p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Active subscriptions</h2>
        <DataTable
          data={subscriptions?.data ?? []}
          columns={columns}
          loading={subsLoading}
          total={subscriptions?.total}
          page={page}
          pageSize={20}
          onPageChange={setPage}
          keyExtractor={(r) => r.id}
          emptyMessage="No subscriptions found"
        />
      </div>

      <SubscribeMemberModal
        open={subModal.open}
        defaultPlanId={subModal.planId}
        onClose={() => setSubModal({ open: false })}
      />
    </div>
  );
}
