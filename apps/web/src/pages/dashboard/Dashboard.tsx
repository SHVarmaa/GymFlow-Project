import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { format, subDays } from 'date-fns';
import { Users, ScanLine, DollarSign, AlertTriangle } from 'lucide-react';
import api from '@/lib/api';
import { StatCard } from '@/components/ui/StatCard';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import type { User, MemberSubscription } from '@gymflow/shared';

interface DashboardStats {
  todayCheckins: number;
  activeMembers: number;
  monthRevenue: number;
  expiringSoon: number;
  checkinTrend: number;
  memberTrend: number;
  revenueTrend: number;
}

interface ActivityItem {
  id: string;
  type: string;
  description: string;
  time: string;
  member?: Pick<User, 'firstName' | 'lastName' | 'photoUrl'>;
}

interface AttendancePoint {
  date: string;
  count: number;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const { data } = await api.get<{ data: DashboardStats }>('/dashboard/stats');
      return data.data;
    },
    refetchInterval: 60_000,
  });

  const { data: attendanceChart } = useQuery({
    queryKey: ['dashboard', 'attendance-chart'],
    queryFn: async () => {
      const { data } = await api.get<{ data: AttendancePoint[] }>('/dashboard/attendance-chart');
      return data.data;
    },
  });

  const { data: recentActivity } = useQuery({
    queryKey: ['dashboard', 'activity'],
    queryFn: async () => {
      const { data } = await api.get<{ data: ActivityItem[] }>('/dashboard/activity');
      return data.data;
    },
    refetchInterval: 30_000,
  });

  const { data: expiring } = useQuery({
    queryKey: ['dashboard', 'expiring'],
    queryFn: async () => {
      const { data } = await api.get<{ data: (MemberSubscription & { member?: User })[] }>(
        '/subscriptions/expiring',
        { params: { days: 7 } }
      );
      return data.data;
    },
  });

  const chartData = attendanceChart ?? Array.from({ length: 30 }, (_, i) => ({
    date: format(subDays(new Date(), 29 - i), 'MMM d'),
    count: Math.floor(Math.random() * 80 + 20),
  }));

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-0.5">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Today's check-ins"
          value={stats?.todayCheckins ?? 0}
          trend={stats?.checkinTrend}
          icon={<ScanLine className="h-5 w-5" />}
          iconColor="blue"
          loading={statsLoading}
          index={0}
        />
        <StatCard
          label="Active members"
          value={stats?.activeMembers ?? 0}
          trend={stats?.memberTrend}
          icon={<Users className="h-5 w-5" />}
          iconColor="green"
          loading={statsLoading}
          index={1}
        />
        <StatCard
          label="Revenue this month"
          value={stats?.monthRevenue ?? 0}
          trend={stats?.revenueTrend}
          icon={<DollarSign className="h-5 w-5" />}
          iconColor="purple"
          loading={statsLoading}
          prefix="₹"
          index={2}
        />
        <StatCard
          label="Expiring in 7 days"
          value={stats?.expiringSoon ?? 0}
          icon={<AlertTriangle className="h-5 w-5" />}
          iconColor="orange"
          loading={statsLoading}
          index={3}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Attendance — last 30 days</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="attendanceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="date"
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                interval={4}
              />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: '#1e1e30',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12,
                  color: '#fff',
                  fontSize: 12,
                }}
                cursor={{ stroke: 'rgba(255,255,255,0.1)' }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#3B82F6"
                strokeWidth={2}
                fill="url(#attendanceGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Recent activity</h2>
          <div className="space-y-3">
            {recentActivity?.slice(0, 6).map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                <Avatar
                  firstName={item.member?.firstName}
                  lastName={item.member?.lastName}
                  src={item.member?.photoUrl}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-300 truncate">{item.description}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{item.time}</p>
                </div>
              </div>
            )) ?? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 animate-pulse">
                    <div className="h-8 w-8 rounded-full bg-surface-800 shrink-0" />
                    <div className="flex-1 space-y-1">
                      <div className="h-3 bg-surface-800 rounded w-3/4" />
                      <div className="h-2 bg-surface-800 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {expiring && expiring.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl bg-orange-500/5 border border-orange-500/20 p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-orange-400" />
            <h2 className="text-sm font-semibold text-orange-300">Expiring this week ({expiring.length})</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {expiring.slice(0, 6).map((sub) => (
              <div key={sub.id} className="flex items-center gap-3 rounded-xl bg-surface-900 border border-white/8 p-3">
                <Avatar
                  firstName={sub.member?.firstName}
                  lastName={sub.member?.lastName}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {sub.member?.firstName} {sub.member?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">Expires {format(new Date(sub.endDate), 'MMM d')}</p>
                </div>
                <Badge status={sub.status} dot />
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
