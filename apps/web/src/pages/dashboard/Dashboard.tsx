import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { format } from 'date-fns';
import { Users, ScanLine, IndianRupee, AlertTriangle } from 'lucide-react';
import {
  MOCK_DASHBOARD_STATS,
  MOCK_REVENUE_DATA,
  MOCK_MEMBERS,
  MOCK_SUBSCRIPTIONS,
  MOCK_ATTENDANCE_TODAY,
} from '@/lib/mockData';
import { useAuthStore } from '@/stores/authStore';
import { StatCard } from '@/components/ui/StatCard';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { differenceInDays } from 'date-fns';

export default function Dashboard() {
  const { demoRole, user } = useAuthStore();
  const stats = MOCK_DASHBOARD_STATS;

  const expiringSoon = MOCK_SUBSCRIPTIONS.filter((s) => {
    const days = differenceInDays(new Date(s.endDate), new Date());
    return s.status === 'ACTIVE' && days >= 0 && days <= 7;
  });

  // Member-specific view
  if (demoRole === 'member') {
    const mySub = MOCK_SUBSCRIPTIONS.find((s) => s.memberId === '3' && s.status === 'ACTIVE');
    const daysLeft = mySub ? differenceInDays(new Date(mySub.endDate), new Date()) : 0;

    return (
      <div className="p-4 lg:p-6 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Welcome back, {user?.firstName}!</h1>
          <p className="text-sm text-gray-500 mt-0.5">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Days of membership" value={daysLeft} icon={<ScanLine className="h-5 w-5" />} iconColor="blue" index={0} suffix="left" />
          <StatCard label="Workouts this month" value={8} icon={<Users className="h-5 w-5" />} iconColor="green" trend={14} index={1} />
          <StatCard label="Check-ins this week" value={5} icon={<ScanLine className="h-5 w-5" />} iconColor="purple" index={2} />
          <StatCard label="Current weight" value="82" icon={<AlertTriangle className="h-5 w-5" />} iconColor="orange" index={3} suffix="kg" />
        </div>

        {mySub && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
          >
            <h2 className="text-sm font-semibold text-gray-900 mb-4">My subscription</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-bold text-gray-900">{mySub.plan?.name} Plan</p>
                <p className="text-sm text-gray-500 mt-0.5">
                  Expires {format(new Date(mySub.endDate), 'MMMM d, yyyy')} · {daysLeft} days left
                </p>
              </div>
              <Badge status={mySub.status} dot />
            </div>
            <div className="mt-4 h-2 rounded-full bg-gray-100">
              <div
                className="h-2 rounded-full bg-blue-500"
                style={{ width: `${Math.min(100, (daysLeft / 365) * 100)}%` }}
              />
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  // Admin / Trainer view
  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's check-ins" value={stats.checkInsToday} trend={stats.checkinTrend} icon={<ScanLine className="h-5 w-5" />} iconColor="blue" index={0} />
        <StatCard label="Active members" value={stats.activeMembers} trend={stats.memberTrend} icon={<Users className="h-5 w-5" />} iconColor="green" index={1} />
        <StatCard label="Revenue this month" value={stats.revenueMonth} trend={stats.revenueTrend} icon={<IndianRupee className="h-5 w-5" />} iconColor="purple" prefix="₹" index={2} />
        <StatCard label="Expiring in 7 days" value={expiringSoon.length} icon={<AlertTriangle className="h-5 w-5" />} iconColor="orange" index={3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
        >
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Revenue — last 30 days</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MOCK_REVENUE_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} interval={4} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, color: '#0f172a', fontSize: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                formatter={(v) => [`₹${Number(v).toLocaleString()}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={2} fill="url(#revenueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Today's check-ins */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
        >
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Today's check-ins</h2>
          <div className="space-y-3">
            {MOCK_ATTENDANCE_TODAY.slice(0, 6).map((log) => {
              const member = MOCK_MEMBERS.find((m) => m.id === log.memberId);
              return (
                <div key={log.id} className="flex items-center gap-3">
                  <Avatar firstName={member?.firstName} lastName={member?.lastName} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {member?.firstName} {member?.lastName}
                    </p>
                    <p className="text-xs text-gray-400">
                      {format(new Date(log.timestamp), 'hh:mm a')}
                    </p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${log.type === 'CHECK_IN' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>
                    {log.type === 'CHECK_IN' ? 'In' : 'Out'}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Expiring soon */}
      {expiringSoon.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl bg-amber-50 border border-amber-200 p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-amber-800">Expiring this week ({expiringSoon.length})</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {expiringSoon.map((sub) => (
              <div key={sub.id} className="flex items-center gap-3 rounded-xl bg-white border border-amber-100 p-3 shadow-sm">
                <Avatar firstName={sub.member?.firstName} lastName={sub.member?.lastName} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {sub.member?.firstName} {sub.member?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {differenceInDays(new Date(sub.endDate), new Date())}d left
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent members */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
      >
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Recent members</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MOCK_MEMBERS.slice(0, 6).map((member) => (
            <div key={member.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
              <Avatar firstName={member.firstName} lastName={member.lastName} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{member.firstName} {member.lastName}</p>
                <p className="text-xs text-gray-400 truncate">{member.email}</p>
              </div>
              <Badge status={member.isActive ? 'ACTIVE' : 'INACTIVE'} dot />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
