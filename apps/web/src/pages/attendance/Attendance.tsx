import { useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ScanLine, Clock, Users, TrendingUp } from 'lucide-react';
import { useTodayAttendance, useAttendance, useCheckIn } from '@/hooks/useAttendance';
import { useMembers } from '@/hooks/useMembers';
import { useAuthStore } from '@/stores/authStore';
import { MOCK_ATTENDANCE_STATS } from '@/lib/mockData';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import type { AttendanceLog, User } from '@gymflow/shared';

export default function Attendance() {
  const { demoRole } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [logPage, setLogPage] = useState(1);

  const { data: todayLogs } = useTodayAttendance();
  const { data: attendancePage } = useAttendance({ date: selectedDate, page: logPage, limit: 20 });
  const { data: membersPage } = useMembers({ search: memberSearch, limit: 8 });
  const checkIn = useCheckIn();

  const isToday = selectedDate === format(new Date(), 'yyyy-MM-dd');
  const todayCount = todayLogs?.length ?? 0;

  const columns: Column<AttendanceLog>[] = [
    {
      key: 'member',
      header: 'Member',
      render: (_, row) => (
        <div className="flex items-center gap-2.5">
          <Avatar
            firstName={(row.member as User | undefined)?.firstName}
            lastName={(row.member as User | undefined)?.lastName}
            size="sm"
          />
          <span className="font-medium text-gray-900">
            {(row.member as User | undefined)?.firstName} {(row.member as User | undefined)?.lastName}
          </span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (_, row) => (
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${row.type === 'CHECK_IN' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>
          {row.type === 'CHECK_IN' ? 'Check-in' : 'Check-out'}
        </span>
      ),
    },
    {
      key: 'timestamp',
      header: 'Time',
      sortable: true,
      render: (_, row) => (
        <span className="flex items-center gap-1.5 text-gray-600">
          <Clock className="h-3.5 w-3.5 text-gray-400" />
          {format(new Date(row.timestamp), 'hh:mm a')}
        </span>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (_, row) => (
        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full capitalize">
          {row.method.toLowerCase().replace('_', ' ')}
        </span>
      ),
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Attendance</h1>
        <p className="text-sm text-gray-500 mt-0.5">Track member check-ins and check-outs</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: <ScanLine className="h-5 w-5" />, value: MOCK_ATTENDANCE_STATS.today, label: "Today's check-ins", color: 'bg-blue-50 text-blue-600' },
          { icon: <Users className="h-5 w-5" />, value: MOCK_ATTENDANCE_STATS.week, label: 'This week', color: 'bg-green-50 text-green-600' },
          { icon: <TrendingUp className="h-5 w-5" />, value: MOCK_ATTENDANCE_STATS.month, label: 'This month', color: 'bg-purple-50 text-purple-600' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5 flex items-center gap-4"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick check-in (admin/trainer only) */}
      {(demoRole === 'admin' || demoRole === 'trainer') && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
        >
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Quick check-in</h2>
          <div className="relative">
            <Input
              placeholder="Search member by name…"
              value={memberSearch}
              onChange={(e) => { setMemberSearch(e.target.value); setSelectedMemberId(''); }}
              leftIcon={<ScanLine className="h-4 w-4" />}
            />
            {memberSearch && (membersPage?.data ?? []).length > 0 && !selectedMemberId && (
              <div className="absolute top-full left-0 right-0 mt-1 rounded-xl bg-white border border-gray-200 shadow-lg overflow-hidden z-10">
                {(membersPage?.data ?? []).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setSelectedMemberId(m.id); setMemberSearch(`${m.firstName} ${m.lastName}`); }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                  >
                    <Avatar firstName={m.firstName} lastName={m.lastName} size="xs" />
                    <span className="text-sm text-gray-700">{m.firstName} {m.lastName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            className="mt-3"
            leftIcon={<ScanLine className="h-4 w-4" />}
            disabled={!selectedMemberId}
            loading={checkIn.isPending}
            onClick={() => { checkIn.mutate(selectedMemberId); setMemberSearch(''); setSelectedMemberId(''); }}
          >
            Check in member
          </Button>
        </motion.div>
      )}

      {/* Log table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900">
            Attendance log {isToday && <span className="text-gray-400 font-normal">— {todayCount} today</span>}
          </h2>
          <input
            type="date"
            value={selectedDate}
            max={format(new Date(), 'yyyy-MM-dd')}
            onChange={(e) => { setSelectedDate(e.target.value); setLogPage(1); }}
            className="rounded-lg bg-gray-50 border border-gray-200 px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:border-blue-400"
          />
        </div>
        <DataTable
          data={isToday ? (todayLogs ?? []) : (attendancePage?.data ?? [])}
          columns={columns}
          total={isToday ? todayCount : attendancePage?.total}
          page={logPage}
          pageSize={20}
          onPageChange={setLogPage}
          keyExtractor={(r) => r.id}
          emptyMessage="No attendance records for this date"
        />
      </motion.div>
    </div>
  );
}
