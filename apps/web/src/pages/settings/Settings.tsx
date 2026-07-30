import { useState } from 'react';
import { motion } from 'framer-motion';
import * as Tabs from '@radix-ui/react-tabs';
import { Building2, MapPin, Bell, CreditCard, Upload, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { MOCK_PLANS } from '@/lib/mockData';

const MOCK_BRANCHES = [
  { id: 'branch1', name: 'FitZone Koramangala', address: '80 Feet Rd, Koramangala', city: 'Bengaluru', state: 'Karnataka', pincode: '560034', phone: '+91 80 4567 8901', isActive: true },
  { id: 'branch2', name: 'FitZone Indiranagar', address: '100 Feet Rd, Indiranagar', city: 'Bengaluru', state: 'Karnataka', pincode: '560038', phone: '+91 80 4567 8902', isActive: true },
];

function OrgSettings() {
  const [form, setForm] = useState({ name: 'FitZone Gyms', primaryColor: '#3B82F6' });
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Organisation profile</h3>
        <div className="flex items-center gap-4 mb-5">
          <div className="h-16 w-16 rounded-2xl bg-gray-100 border border-gray-200 flex items-center justify-center">
            <Building2 className="h-7 w-7 text-gray-400" />
          </div>
          <Button variant="secondary" size="sm" leftIcon={<Upload className="h-4 w-4" />}>
            Upload logo
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Organisation name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Brand colour</label>
            <div className="flex items-center gap-2">
              <input type="color" value={form.primaryColor} onChange={(e) => setForm((f) => ({ ...f, primaryColor: e.target.value }))}
                className="h-10 w-14 rounded-lg cursor-pointer bg-transparent border-0" />
              <span className="text-sm text-gray-500 font-mono">{form.primaryColor}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-4">
          {[
            { label: 'Timezone', value: 'Asia/Kolkata' },
            { label: 'Currency', value: 'INR' },
            { label: 'Country', value: 'India' },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className="text-sm font-semibold text-gray-900">{value}</p>
            </div>
          ))}
        </div>
        <Button className="mt-4">Save changes</Button>
      </div>
    </div>
  );
}

function BranchSettings() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{MOCK_BRANCHES.length} branches</p>
        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>Add branch</Button>
      </div>
      {MOCK_BRANCHES.map((b) => (
        <div key={b.id} className="rounded-2xl bg-white border border-gray-100 shadow-sm p-4 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-gray-900">{b.name}</h3>
              <Badge status={b.isActive ? 'ACTIVE' : 'INACTIVE'} dot />
            </div>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {b.address}, {b.city}, {b.state} — {b.pincode}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{b.phone}</p>
          </div>
          <Button variant="ghost" size="sm">Edit</Button>
        </div>
      ))}
    </div>
  );
}

function PlanSettings() {
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: '', durationDays: '30', price: '', features: '' });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{MOCK_PLANS.length} plans</p>
        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
          Create plan
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {MOCK_PLANS.map((plan) => (
          <div key={plan.id} className="rounded-2xl bg-white border border-gray-100 shadow-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-gray-900">{plan.name}</h3>
              <div className="flex items-center gap-2">
                <Badge status={plan.isActive ? 'ACTIVE' : 'INACTIVE'} dot />
                <button className="text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">₹{plan.price.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mb-2">{plan.durationDays} days</p>
            {plan.features.length > 0 && (
              <ul className="space-y-1">
                {plan.features.map((f) => (
                  <li key={f} className="text-xs text-gray-500">• {f}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create subscription plan" size="md">
        <div className="space-y-4">
          <Input label="Plan name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Monthly" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Duration (days)" type="number" value={form.durationDays} onChange={(e) => setForm((f) => ({ ...f, durationDays: e.target.value }))} />
            <Input label="Price (₹)" type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Features (one per line)</label>
            <textarea
              value={form.features}
              onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))}
              rows={4}
              placeholder="Unlimited gym access&#10;Personal trainer session&#10;Locker access"
              className="rounded-xl bg-white border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 resize-none focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={() => setCreateOpen(false)} disabled={!form.name}>Create plan</Button>
          </div>
        </div>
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

  const labels: Record<keyof typeof prefs, string> = {
    expiryAlerts: 'Subscription expiry alerts',
    paymentConfirmations: 'Payment confirmations',
    newMemberJoined: 'New member joined',
    attendanceUpdates: 'Attendance updates',
    communityPosts: 'Community posts',
    weeklyReports: 'Weekly performance reports',
  };

  return (
    <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5 space-y-4">
      <h3 className="text-sm font-semibold text-gray-900">Notification preferences</h3>
      {(Object.keys(prefs) as (keyof typeof prefs)[]).map((key) => (
        <label key={key} className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-gray-700">{labels[key]}</span>
          <button
            type="button"
            onClick={() => setPrefs((p) => ({ ...p, [key]: !p[key] }))}
            className={`relative h-6 w-11 rounded-full transition-colors ${prefs[key] ? 'bg-blue-600' : 'bg-gray-200'}`}
          >
            <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${prefs[key] ? 'translate-x-5' : ''}`} />
          </button>
        </label>
      ))}
      <Button className="mt-2">Save preferences</Button>
    </div>
  );
}

export default function Settings() {
  const TABS = [
    { value: 'org', label: 'Organisation', icon: <Building2 className="h-4 w-4" /> },
    { value: 'branches', label: 'Branches', icon: <MapPin className="h-4 w-4" /> },
    { value: 'plans', label: 'Plans', icon: <CreditCard className="h-4 w-4" /> },
    { value: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Configure your FitZone Gyms organisation</p>
      </div>

      <Tabs.Root defaultValue="org">
        <Tabs.List className="flex gap-1 bg-gray-100 rounded-xl p-1 border border-gray-200 overflow-x-auto mb-6">
          {TABS.map((tab) => (
            <Tabs.Trigger key={tab.value} value={tab.value} asChild>
              <button className="shrink-0 flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors text-gray-500 data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm">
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
