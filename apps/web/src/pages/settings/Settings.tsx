import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as Tabs from '@radix-ui/react-tabs';
import { Building2, MapPin, Bell, CreditCard, Upload, Plus, Edit2, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { useCreateSubscriptionPlan, useSubscriptionPlans } from '@/hooks/useSubscriptions';
import type { Organization, Branch, SubscriptionPlan } from '@gymflow/shared';

function OrgSettings() {
  const qc = useQueryClient();
  const { data: org } = useQuery({
    queryKey: ['org'],
    queryFn: async () => { const { data } = await api.get<{ data: Organization }>('/org'); return data.data; },
  });

  const updateOrg = useMutation({
    mutationFn: async (input: Partial<Organization>) => {
      const { data } = await api.patch('/org', input);
      return data.data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['org'] }); toast.success('Organisation updated'); },
    onError: () => toast.error('Failed to update organisation'),
  });

  const [form, setForm] = useState({ name: org?.name ?? '', primaryColor: org?.primaryColor ?? '#3B82F6' });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-surface-900 border border-white/8 p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Organisation profile</h3>
        <div className="flex items-center gap-4 mb-5">
          <div className="h-16 w-16 rounded-2xl bg-surface-800 border border-white/10 flex items-center justify-center">
            {org?.logoUrl ? (
              <img src={org.logoUrl} alt="Logo" className="h-full w-full object-cover rounded-2xl" />
            ) : (
              <Building2 className="h-7 w-7 text-gray-500" />
            )}
          </div>
          <Button variant="secondary" size="sm" leftIcon={<Upload className="h-4 w-4" />}>
            Upload logo
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Organisation name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="FitLife Gym"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-300">Brand colour</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.primaryColor}
                onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))}
                className="h-10 w-14 rounded-lg cursor-pointer bg-transparent border-0"
              />
              <span className="text-sm text-gray-400 font-mono">{form.primaryColor}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
          {[
            { label: 'Timezone', value: org?.timezone },
            { label: 'Currency', value: org?.currency },
            { label: 'Country', value: org?.country },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-gray-500 mb-1">{label}</p>
              <p className="text-sm font-medium text-white">{value ?? '—'}</p>
            </div>
          ))}
        </div>
        <Button
          className="mt-4"
          loading={updateOrg.isPending}
          onClick={() => updateOrg.mutate({ name: form.name, primaryColor: form.primaryColor })}
        >
          Save changes
        </Button>
      </div>
    </div>
  );
}

function BranchSettings() {
  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: async () => { const { data } = await api.get<{ data: Branch[] }>('/branches'); return data.data; },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-400">{branches?.length ?? 0} branch(es)</p>
        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>Add branch</Button>
      </div>
      {branches?.map((b) => (
        <div key={b.id} className="rounded-2xl bg-surface-900 border border-white/8 p-4 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-white">{b.name}</h3>
              <Badge status={b.isActive ? 'ACTIVE' : 'INACTIVE'} dot />
            </div>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {b.address}, {b.city}, {b.state} — {b.pincode}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">{b.phone}</p>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" leftIcon={<Edit2 className="h-3.5 w-3.5" />}>Edit</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function PlanSettings() {
  const [createOpen, setCreateOpen] = useState(false);
  const { data: plans } = useSubscriptionPlans();
  const createPlan = useCreateSubscriptionPlan();
  const [form, setForm] = useState({ name: '', durationDays: 30, price: 0, features: '', isActive: true });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createPlan.mutate(
      {
        name: form.name,
        durationDays: form.durationDays,
        price: form.price,
        features: form.features.split('\n').filter(Boolean),
        isActive: form.isActive,
        branchId: undefined,
      },
      { onSuccess: () => setCreateOpen(false) }
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-400">{plans?.length ?? 0} plan(s)</p>
        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
          Create plan
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {plans?.map((plan) => (
          <div key={plan.id} className="rounded-2xl bg-surface-900 border border-white/8 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-white">{plan.name}</h3>
              <div className="flex items-center gap-2">
                <Badge status={plan.isActive ? 'ACTIVE' : 'INACTIVE'} dot />
                <button className="text-gray-500 hover:text-red-400 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xl font-bold text-white mb-1">₹{plan.price.toLocaleString()}</p>
            <p className="text-xs text-gray-500">{plan.durationDays} days</p>
            {plan.features.length > 0 && (
              <ul className="mt-2 space-y-0.5">
                {plan.features.map((f) => (
                  <li key={f} className="text-xs text-gray-400">• {f}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create subscription plan" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Plan name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Duration (days)" type="number" value={form.durationDays} onChange={(e) => setForm((f) => ({ ...f, durationDays: Number(e.target.value) }))} />
            <Input label="Price (₹)" type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-300">Features (one per line)</label>
            <textarea
              value={form.features}
              onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))}
              rows={4}
              placeholder="Unlimited gym access&#10;Personal trainer session&#10;Locker access"
              className="rounded-xl bg-surface-800 border border-white/10 px-3 py-2.5 text-sm text-white placeholder:text-gray-500 resize-none focus:outline-none focus:border-primary-500/50"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="secondary" type="button" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" loading={createPlan.isPending} disabled={!form.name}>Create plan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function NotificationSettings() {
  const [prefs, setPrefs] = useState({
    expiryAlerts: true,
    paymentConfirmations: true,
    newMemberJoined: true,
    attendanceUpdates: false,
    communityPosts: true,
    weeklyReports: true,
  });

  const toggleMap: Record<keyof typeof prefs, string> = {
    expiryAlerts: 'Subscription expiry alerts',
    paymentConfirmations: 'Payment confirmations',
    newMemberJoined: 'New member joined',
    attendanceUpdates: 'Attendance updates',
    communityPosts: 'Community posts',
    weeklyReports: 'Weekly performance reports',
  };

  return (
    <div className="rounded-2xl bg-surface-900 border border-white/8 p-5 space-y-4">
      <h3 className="text-sm font-semibold text-white">Notification preferences</h3>
      {(Object.keys(prefs) as (keyof typeof prefs)[]).map((key) => (
        <label key={key} className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-gray-300">{toggleMap[key]}</span>
          <button
            type="button"
            onClick={() => setPrefs((p) => ({ ...p, [key]: !p[key] }))}
            className={`relative h-6 w-11 rounded-full transition-colors ${prefs[key] ? 'bg-primary-500' : 'bg-surface-700'}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${prefs[key] ? 'translate-x-5' : ''}`}
            />
          </button>
        </label>
      ))}
      <Button className="mt-2" onClick={() => toast.success('Preferences saved')}>Save preferences</Button>
    </div>
  );
}

export default function Settings() {
  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">Configure your GymFlow organisation</p>
      </div>

      <Tabs.Root defaultValue="org">
        <Tabs.List className="flex gap-1 bg-surface-900 rounded-xl p-1 border border-white/8 overflow-x-auto mb-6">
          {[
            { value: 'org', label: 'Organisation', icon: <Building2 className="h-4 w-4" /> },
            { value: 'branches', label: 'Branches', icon: <MapPin className="h-4 w-4" /> },
            { value: 'plans', label: 'Plans', icon: <CreditCard className="h-4 w-4" /> },
            { value: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
          ].map((tab) => (
            <Tabs.Trigger key={tab.value} value={tab.value} asChild>
              <button className="shrink-0 flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors text-gray-400 data-[state=active]:bg-primary-500/15 data-[state=active]:text-primary-400">
                {tab.icon}
                {tab.label}
              </button>
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="org">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <OrgSettings />
          </motion.div>
        </Tabs.Content>

        <Tabs.Content value="branches">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <BranchSettings />
          </motion.div>
        </Tabs.Content>

        <Tabs.Content value="plans">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <PlanSettings />
          </motion.div>
        </Tabs.Content>

        <Tabs.Content value="notifications">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <NotificationSettings />
          </motion.div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
