import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { format } from 'date-fns';
import { TrendingUp, Scale, Plus } from 'lucide-react';
import { useProgressLogs, useLogProgress } from '@/hooks/useProgress';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { DataTable, type Column } from '@/components/ui/DataTable';
import type { ProgressLog } from '@gymflow/shared';

function LogProgressModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const logProgress = useLogProgress();
  const [form, setForm] = useState({
    weight: '', bodyFatPercent: '', muscleMassKg: '',
    chest: '', waist: '', hips: '', arms: '', thighs: '', calves: '', shoulders: '',
    notes: '',
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const num = (v: string) => (v ? Number(v) : undefined);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    logProgress.mutate(
      {
        weight: num(form.weight),
        bodyFatPercent: num(form.bodyFatPercent),
        muscleMassKg: num(form.muscleMassKg),
        chest: num(form.chest),
        waist: num(form.waist),
        hips: num(form.hips),
        arms: num(form.arms),
        thighs: num(form.thighs),
        calves: num(form.calves),
        shoulders: num(form.shoulders),
        notes: form.notes || undefined,
      },
      { onSuccess: onClose }
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="Log measurements" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <Input label="Weight (kg)" type="number" step="0.1" value={form.weight} onChange={(e) => set('weight', e.target.value)} />
          <Input label="Body fat (%)" type="number" step="0.1" value={form.bodyFatPercent} onChange={(e) => set('bodyFatPercent', e.target.value)} />
          <Input label="Muscle mass (kg)" type="number" step="0.1" value={form.muscleMassKg} onChange={(e) => set('muscleMassKg', e.target.value)} />
        </div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Body measurements (cm)</p>
        <div className="grid grid-cols-3 gap-3">
          {(['chest', 'waist', 'hips', 'arms', 'thighs', 'calves', 'shoulders'] as const).map((field) => (
            <Input
              key={field}
              label={field.charAt(0).toUpperCase() + field.slice(1)}
              type="number"
              step="0.1"
              value={form[field]}
              onChange={(e) => set(field, e.target.value)}
            />
          ))}
        </div>
        <Input label="Notes" value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Optional notes…" />
        <div className="flex gap-2 justify-end pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={logProgress.isPending}>Save measurements</Button>
        </div>
      </form>
    </Modal>
  );
}

function getBMICategory(bmi: number) {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-400' };
  if (bmi < 25) return { label: 'Normal', color: 'text-green-400' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-400' };
  return { label: 'Obese', color: 'text-red-400' };
}

export default function Progress() {
  const [logOpen, setLogOpen] = useState(false);
  const { data: logs, isLoading } = useProgressLogs();

  const chartData = (logs ?? []).slice(-30).map((l) => ({
    date: format(new Date(l.recordedAt), 'MMM d'),
    weight: l.weight,
    bodyFat: l.bodyFatPercent,
  }));

  const latestLog = logs?.[0];
  const bmiInfo = latestLog?.bmi ? getBMICategory(latestLog.bmi) : null;

  const columns: Column<ProgressLog>[] = [
    { key: 'recordedAt', header: 'Date', sortable: true, render: (_, r) => <span className="text-gray-300">{format(new Date(r.recordedAt), 'MMM d, yyyy')}</span> },
    { key: 'weight', header: 'Weight', render: (_, r) => <span className="font-medium text-white">{r.weight ? `${r.weight} kg` : '—'}</span> },
    { key: 'bodyFatPercent', header: 'Body fat', render: (_, r) => <span className="text-gray-300">{r.bodyFatPercent ? `${r.bodyFatPercent}%` : '—'}</span> },
    { key: 'bmi', header: 'BMI', render: (_, r) => <span className="font-medium text-white">{r.bmi?.toFixed(1) ?? '—'}</span> },
    { key: 'waist', header: 'Waist', render: (_, r) => <span className="text-gray-300">{r.waist ? `${r.waist} cm` : '—'}</span> },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Progress</h1>
          <p className="text-sm text-gray-400 mt-0.5">Track your body measurements over time</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setLogOpen(true)}>
          Log measurements
        </Button>
      </div>

      {latestLog && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Current weight', value: latestLog.weight ? `${latestLog.weight} kg` : '—', icon: <Scale className="h-5 w-5" />, color: 'text-blue-400 bg-blue-500/15' },
            { label: 'BMI', value: latestLog.bmi ? `${latestLog.bmi.toFixed(1)}` : '—', sub: bmiInfo?.label, icon: <TrendingUp className="h-5 w-5" />, color: `${bmiInfo?.color} bg-surface-800` },
            { label: 'Body fat', value: latestLog.bodyFatPercent ? `${latestLog.bodyFatPercent}%` : '—', icon: <TrendingUp className="h-5 w-5" />, color: 'text-orange-400 bg-orange-500/15' },
            { label: 'Muscle mass', value: latestLog.muscleMassKg ? `${latestLog.muscleMassKg} kg` : '—', icon: <TrendingUp className="h-5 w-5" />, color: 'text-green-400 bg-green-500/15' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="rounded-2xl bg-surface-900 border border-white/8 p-4"
            >
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl mb-3 ${stat.color.split(' ')[1]}`}>
                <span className={stat.color.split(' ')[0]}>{stat.icon}</span>
              </div>
              <div className="text-xl font-bold text-white">{stat.value}</div>
              {stat.sub && <div className={`text-xs font-medium mt-0.5 ${bmiInfo?.color}`}>{stat.sub}</div>}
              <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      )}

      {chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Weight trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ background: '#1e1e30', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#fff', fontSize: 12 }}
                cursor={{ stroke: 'rgba(255,255,255,0.1)' }}
              />
              <Line type="monotone" dataKey="weight" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6', r: 3 }} activeDot={{ r: 5 }} name="Weight (kg)" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl bg-surface-900 border border-white/8 p-5"
      >
        <h2 className="text-sm font-semibold text-white mb-4">Measurement history</h2>
        <DataTable
          data={logs ?? []}
          columns={columns}
          loading={isLoading}
          keyExtractor={(r) => r.id}
          emptyMessage="No measurements logged yet"
        />
      </motion.div>

      <LogProgressModal open={logOpen} onClose={() => setLogOpen(false)} />
    </div>
  );
}
