import { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { format } from 'date-fns';
import { TrendingUp, Scale, Plus } from 'lucide-react';
import { useProgressLogs } from '@/hooks/useProgress';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { DataTable, type Column } from '@/components/ui/DataTable';
import type { ProgressLog } from '@gymflow/shared';

function LogProgressModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({
    weight: '', bodyFatPercent: '', muscleMassKg: '',
    chest: '', waist: '', hips: '', arms: '', thighs: '', calves: '', shoulders: '', notes: '',
  });
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Modal open={open} onClose={onClose} title="Log measurements" size="lg">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <Input label="Weight (kg)" type="number" step="0.1" value={form.weight} onChange={(e) => set('weight', e.target.value)} />
          <Input label="Body fat (%)" type="number" step="0.1" value={form.bodyFatPercent} onChange={(e) => set('bodyFatPercent', e.target.value)} />
          <Input label="Muscle mass (kg)" type="number" step="0.1" value={form.muscleMassKg} onChange={(e) => set('muscleMassKg', e.target.value)} />
        </div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Body measurements (cm)</p>
        <div className="grid grid-cols-3 gap-3">
          {(['chest', 'waist', 'hips', 'arms', 'thighs', 'calves', 'shoulders'] as const).map((field) => (
            <Input key={field} label={field.charAt(0).toUpperCase() + field.slice(1)} type="number" step="0.1" value={form[field]} onChange={(e) => set(field, e.target.value)} />
          ))}
        </div>
        <Input label="Notes" value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Optional notes…" />
        <div className="flex gap-2 justify-end pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button onClick={onClose}>Save measurements (demo)</Button>
        </div>
      </div>
    </Modal>
  );
}

function getBMICategory(bmi: number) {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-600' };
  if (bmi < 25) return { label: 'Normal', color: 'text-emerald-600' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-amber-600' };
  return { label: 'Obese', color: 'text-red-600' };
}

export default function Progress() {
  const [logOpen, setLogOpen] = useState(false);
  const { data: logs } = useProgressLogs();

  const chartData = (logs ?? []).map((l) => ({
    date: format(new Date(l.recordedAt), 'MMM d'),
    weight: l.weight,
    bodyFat: l.bodyFatPercent,
  }));

  const latestLog = logs?.[logs.length - 1];
  const bmiInfo = latestLog?.bmi ? getBMICategory(latestLog.bmi) : null;

  const columns: Column<ProgressLog>[] = [
    { key: 'recordedAt', header: 'Date', sortable: true, render: (_, r) => <span className="text-gray-500">{format(new Date(r.recordedAt), 'MMM d, yyyy')}</span> },
    { key: 'weight', header: 'Weight', render: (_, r) => <span className="font-semibold text-gray-900">{r.weight ? `${r.weight} kg` : '—'}</span> },
    { key: 'bodyFatPercent', header: 'Body fat', render: (_, r) => <span className="text-gray-600">{r.bodyFatPercent ? `${r.bodyFatPercent}%` : '—'}</span> },
    { key: 'bmi', header: 'BMI', render: (_, r) => <span className="font-semibold text-gray-900">{r.bmi?.toFixed(1) ?? '—'}</span> },
    { key: 'waist', header: 'Waist', render: (_, r) => <span className="text-gray-600">{r.waist ? `${r.waist} cm` : '—'}</span> },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Progress</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track your body measurements over time</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setLogOpen(true)}>
          Log measurements
        </Button>
      </div>

      {latestLog && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Current weight', value: latestLog.weight ? `${latestLog.weight} kg` : '—', icon: <Scale className="h-5 w-5" />, bg: 'bg-blue-50', color: 'text-blue-600' },
            { label: 'BMI', value: latestLog.bmi ? latestLog.bmi.toFixed(1) : '—', sub: bmiInfo?.label, icon: <TrendingUp className="h-5 w-5" />, bg: 'bg-gray-50', color: bmiInfo?.color ?? 'text-gray-600' },
            { label: 'Body fat', value: latestLog.bodyFatPercent ? `${latestLog.bodyFatPercent}%` : '—', icon: <TrendingUp className="h-5 w-5" />, bg: 'bg-orange-50', color: 'text-orange-600' },
            { label: 'Muscle mass', value: latestLog.muscleMassKg ? `${latestLog.muscleMassKg} kg` : '—', icon: <TrendingUp className="h-5 w-5" />, bg: 'bg-emerald-50', color: 'text-emerald-600' },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="rounded-2xl bg-white border border-gray-100 shadow-sm p-4"
            >
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl mb-3 ${stat.bg} ${stat.color}`}>
                {stat.icon}
              </div>
              <div className="text-xl font-bold text-gray-900">{stat.value}</div>
              {stat.sub && <div className={`text-xs font-semibold mt-0.5 ${stat.color}`}>{stat.sub}</div>}
              <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      )}

      {chartData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
        >
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Weight trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, color: '#0f172a', fontSize: 12 }} />
              <Line type="monotone" dataKey="weight" stroke="#3B82F6" strokeWidth={2.5} dot={{ fill: '#3B82F6', r: 4, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} name="Weight (kg)" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
      >
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Measurement history</h2>
        <DataTable data={logs ?? []} columns={columns} keyExtractor={(r) => r.id} emptyMessage="No measurements logged yet" />
      </motion.div>

      <LogProgressModal open={logOpen} onClose={() => setLogOpen(false)} />
    </div>
  );
}
