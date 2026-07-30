import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { BarChart3, TrendingUp, Users, DollarSign } from 'lucide-react';
import api from '@/lib/api';
import { StatCard } from '@/components/ui/StatCard';
import { DataTable, type Column } from '@/components/ui/DataTable';

interface ReportData {
  revenue: { date: string; amount: number }[];
  memberGrowth: { date: string; count: number; new: number }[];
  attendanceHeatmap: { day: string; hour: number; count: number }[];
  planDistribution: { name: string; value: number }[];
  topMetrics: { metric: string; value: string; change: string }[];
  summary: { totalRevenue: number; newMembers: number; avgAttendance: number; activeSubscriptions: number };
}

const CHART_COLORS = ['#3B82F6', '#22C55E', '#a855f7', '#f97316', '#ec4899', '#06b6d4'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

type MetricRow = { metric: string; value: string; change: string };

export default function Reports() {
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

  const { data, isLoading } = useQuery({
    queryKey: ['reports', startDate, endDate],
    queryFn: async () => {
      const { data } = await api.get<{ data: ReportData }>('/reports', {
        params: { startDate, endDate },
      });
      return data.data;
    },
  });

  const tooltipStyle = {
    contentStyle: {
      background: '#1e1e30',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 12,
      color: '#fff',
      fontSize: 12,
    },
    cursor: { fill: 'rgba(255,255,255,0.03)' },
  };

  const metricColumns: Column<MetricRow>[] = [
    { key: 'metric', header: 'Metric', render: (_, r) => <span className="font-medium text-white">{r.metric}</span> },
    { key: 'value', header: 'Value', render: (_, r) => <span className="font-semibold text-white">{r.value}</span> },
    {
      key: 'change',
      header: 'Change',
      render: (_, r) => (
        <span className={r.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}>
          {r.change}
        </span>
      ),
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Reports & Analytics</h1>
          <p className="text-sm text-gray-400 mt-0.5">Insights into your gym's performance</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg bg-surface-800 border border-white/10 px-3 py-1.5 text-xs text-white focus:outline-none"
          />
          <span className="text-gray-500 text-xs">to</span>
          <input
            type="date"
            value={endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg bg-surface-800 border border-white/10 px-3 py-1.5 text-xs text-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total revenue" value={data?.summary.totalRevenue ?? 0} icon={<DollarSign className="h-5 w-5" />} iconColor="green" loading={isLoading} prefix="₹" index={0} />
        <StatCard label="New members" value={data?.summary.newMembers ?? 0} icon={<Users className="h-5 w-5" />} iconColor="blue" loading={isLoading} index={1} />
        <StatCard label="Avg daily attendance" value={data?.summary.avgAttendance ?? 0} icon={<BarChart3 className="h-5 w-5" />} iconColor="purple" loading={isLoading} index={2} />
        <StatCard label="Active subscriptions" value={data?.summary.activeSubscriptions ?? 0} icon={<TrendingUp className="h-5 w-5" />} iconColor="orange" loading={isLoading} index={3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Daily revenue</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data?.revenue ?? []} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} formatter={(v) => [`₹${Number(v).toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="amount" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Member growth</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data?.memberGrowth ?? []} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} />
              <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
              <Line type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} dot={false} name="Total members" />
              <Line type="monotone" dataKey="new" stroke="#22C55E" strokeWidth={2} dot={false} name="New members" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Plan distribution</h2>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie
                  data={data?.planDistribution ?? []}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {(data?.planDistribution ?? []).map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {(data?.planDistribution ?? []).map((item, i) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  <span className="text-xs text-gray-300 flex-1 truncate">{item.name}</span>
                  <span className="text-xs font-semibold text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Attendance heatmap</h2>
          <div className="grid grid-cols-8 gap-1">
            <div />
            {DAYS.map((d) => (
              <div key={d} className="text-center text-[10px] text-gray-500">{d}</div>
            ))}
            {Array.from({ length: 12 }, (_, hour) => (
              <>
                <div key={`h${hour}`} className="text-[10px] text-gray-600 text-right pr-1">{(hour * 2 + 6) % 24}:00</div>
                {DAYS.map((_, di) => {
                  const cell = data?.attendanceHeatmap?.find((c) => c.hour === hour && c.day === DAYS[di]);
                  const count = cell?.count ?? 0;
                  const intensity = Math.min(count / 30, 1);
                  return (
                    <div
                      key={`${hour}-${di}`}
                      className="aspect-square rounded-sm"
                      style={{
                        background: count === 0
                          ? 'rgba(255,255,255,0.03)'
                          : `rgba(59,130,246,${0.1 + intensity * 0.85})`,
                      }}
                      title={`${DAYS[di]} ${(hour * 2 + 6) % 24}:00 — ${count} check-ins`}
                    />
                  );
                })}
              </>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl bg-surface-900 border border-white/8 p-5"
      >
        <h2 className="text-sm font-semibold text-white mb-4">Top metrics</h2>
        <DataTable
          data={(data?.topMetrics ?? []) as MetricRow[]}
          columns={metricColumns}
          loading={isLoading}
          keyExtractor={(r) => r.metric}
          emptyMessage="No metrics available"
        />
      </motion.div>
    </div>
  );
}
