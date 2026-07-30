import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { BarChart3, TrendingUp, Users, IndianRupee } from 'lucide-react';
import { MOCK_REVENUE_DATA, MOCK_MEMBER_GROWTH, MOCK_SUBSCRIPTIONS, MOCK_PLANS } from '@/lib/mockData';
import { StatCard } from '@/components/ui/StatCard';
import { DataTable, type Column } from '@/components/ui/DataTable';

const CHART_COLORS = ['#3B82F6', '#22C55E', '#a855f7', '#f97316', '#ec4899'];

const tooltipStyle = {
  contentStyle: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    color: '#0f172a',
    fontSize: 12,
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
  },
};

// Plan distribution derived from mock subscriptions
const planDist = MOCK_PLANS.map((plan) => ({
  name: plan.name,
  value: MOCK_SUBSCRIPTIONS.filter((s) => s.planId === plan.id && s.status === 'ACTIVE').length,
}));

// Top metrics table
const TOP_METRICS = [
  { metric: 'Total revenue (month)', value: '₹87,450', change: '+8.3%' },
  { metric: 'New members (month)', value: '14', change: '+12.5%' },
  { metric: 'Avg daily attendance', value: '34', change: '+5.2%' },
  { metric: 'Active subscriptions', value: '142', change: '+3.8%' },
  { metric: 'Churn rate', value: '2.1%', change: '-0.4%' },
  { metric: 'Avg subscription value', value: '₹4,200', change: '+2.1%' },
];

type MetricRow = { metric: string; value: string; change: string };

export default function Reports() {
  const metricColumns: Column<MetricRow>[] = [
    { key: 'metric', header: 'Metric', render: (_, r) => <span className="font-medium text-gray-900">{r.metric}</span> },
    { key: 'value', header: 'Value', render: (_, r) => <span className="font-bold text-gray-900">{r.value}</span> },
    {
      key: 'change', header: 'vs last month',
      render: (_, r) => (
        <span className={`font-semibold ${r.change.startsWith('+') ? 'text-emerald-600' : 'text-red-500'}`}>
          {r.change}
        </span>
      ),
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Reports &amp; Analytics</h1>
        <p className="text-sm text-gray-500 mt-0.5">Insights into FitZone Gyms performance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total revenue" value={87450} icon={<IndianRupee className="h-5 w-5" />} iconColor="green" trend={8} prefix="₹" index={0} />
        <StatCard label="New members" value={14} icon={<Users className="h-5 w-5" />} iconColor="blue" trend={13} index={1} />
        <StatCard label="Avg daily attendance" value={34} icon={<BarChart3 className="h-5 w-5" />} iconColor="purple" trend={5} index={2} />
        <StatCard label="Active subscriptions" value={142} icon={<TrendingUp className="h-5 w-5" />} iconColor="orange" trend={4} index={3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Daily revenue bar chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
        >
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Daily revenue (last 30 days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MOCK_REVENUE_DATA} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} interval={4} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} formatter={(v) => [`₹${Number(v).toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="amount" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Member growth line chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
        >
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Member growth (12 months)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MOCK_MEMBER_GROWTH} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} />
              <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
              <Line type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} dot={false} name="Total members" />
              <Line type="monotone" dataKey="new" stroke="#22C55E" strokeWidth={2} dot={false} name="New members" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Plan distribution pie */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
        >
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Plan distribution</h2>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie data={planDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                  {planDist.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {planDist.map((item, i) => (
                <div key={item.name} className="flex items-center gap-2.5">
                  <div className="h-3 w-3 rounded-full shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  <span className="text-sm text-gray-600 flex-1">{item.name}</span>
                  <span className="text-sm font-bold text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Attendance heatmap */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
        >
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Attendance heatmap</h2>
          {(() => {
            const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            const hours = Array.from({ length: 12 }, (_, h) => h * 2 + 6);
            return (
              <div className="grid gap-1" style={{ gridTemplateColumns: '2rem repeat(7, 1fr)' }}>
                <div />
                {DAYS.map((d) => <div key={d} className="text-center text-[10px] font-medium text-gray-400">{d}</div>)}
                {hours.map((hour) => (
                  <>
                    <div key={`h${hour}`} className="text-[10px] text-gray-400 text-right pr-1 leading-4">{hour}:00</div>
                    {DAYS.map((_, di) => {
                      const intensity = Math.random();
                      const count = Math.round(intensity * 35);
                      return (
                        <div
                          key={`${hour}-${di}`}
                          className="aspect-square rounded-sm"
                          style={{ background: count === 0 ? '#f8fafc' : `rgba(59,130,246,${0.08 + intensity * 0.82})` }}
                          title={`${DAYS[di]} ${hour}:00 — ${count} check-ins`}
                        />
                      );
                    })}
                  </>
                ))}
              </div>
            );
          })()}
        </motion.div>
      </div>

      {/* Top metrics table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
      >
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Key metrics</h2>
        <DataTable
          data={TOP_METRICS}
          columns={metricColumns}
          keyExtractor={(r) => r.metric}
          emptyMessage="No metrics available"
        />
      </motion.div>
    </div>
  );
}
