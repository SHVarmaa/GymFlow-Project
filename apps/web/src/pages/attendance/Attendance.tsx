import { useState } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ScanLine, UserCheck, Clock, RefreshCw } from 'lucide-react';
import { useAttendance, useTodayAttendance, useCheckIn } from '@/hooks/useAttendance';
import { useMembers } from '@/hooks/useMembers';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import type { AttendanceLog, User } from '@gymflow/shared';

export default function Attendance() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [logPage, setLogPage] = useState(1);

  const { data: todayLogs, isLoading: todayLoading, refetch } = useTodayAttendance();
  const { data: attendancePage, isLoading: logLoading } = useAttendance({
    date: selectedDate,
    page: logPage,
    limit: 20,
  });
  const { data: membersPage } = useMembers({ search: memberSearch, limit: 10 });
  const checkIn = useCheckIn();

  const todayCount = todayLogs?.length ?? 0;
  const isToday = selectedDate === format(new Date(), 'yyyy-MM-dd');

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
          <span className="font-medium text-white">
            {(row.member as User | undefined)?.firstName} {(row.member as User | undefined)?.lastName}
          </span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (_, row) => (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${row.type === 'CHECK_IN' ? 'bg-green-500/15 text-green-400' : 'bg-orange-500/15 text-orange-400'}`}>
          {row.type === 'CHECK_IN' ? 'Check-in' : 'Check-out'}
        </span>
      ),
    },
    {
      key: 'timestamp',
      header: 'Time',
      sortable: true,
      render: (_, row) => (
        <span className="flex items-center gap-1.5 text-gray-300">
          <Clock className="h-3.5 w-3.5 text-gray-500" />
          {format(new Date(row.timestamp), 'hh:mm a')}
        </span>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (_, row) => (
        <span className="text-xs text-gray-500 capitalize">{row.method.toLowerCase()}</span>
      ),
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Attendance</h1>
          <p className="text-sm text-gray-400 mt-0.5">Track member check-ins</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={() => refetch()}
        >
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-1 rounded-2xl bg-surface-900 border border-white/8 p-5 flex items-center gap-4"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15">
            <ScanLine className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <div className="text-3xl font-bold text-white">{todayCount}</div>
            <div className="text-sm text-gray-400">Today's check-ins</div>
            {todayLoading && <div className="text-xs text-gray-600 mt-0.5 animate-pulse">Refreshing…</div>}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-2 rounded-2xl bg-surface-900 border border-white/8 p-5"
        >
          <h2 className="text-sm font-semibold text-white mb-4">Quick check-in</h2>
          <div className="relative">
            <Input
              placeholder="Search member by name…"
              value={memberSearch}
              onChange={(e) => { setMemberSearch(e.target.value); setSelectedMemberId(''); }}
              leftIcon={<UserCheck className="h-4 w-4" />}
            />
            {memberSearch && membersPage && membersPage.data.length > 0 && !selectedMemberId && (
              <div className="absolute top-full left-0 right-0 mt-1 rounded-xl bg-surface-800 border border-white/10 shadow-glass overflow-hidden z-10">
                {membersPage.data.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setSelectedMemberId(m.id); setMemberSearch(`${m.firstName} ${m.lastName}`); }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
                  >
                    <Avatar firstName={m.firstName} lastName={m.lastName} size="xs" />
                    <span className="text-sm text-gray-200">{m.firstName} {m.lastName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            className="mt-3 w-full sm:w-auto"
            leftIcon={<ScanLine className="h-4 w-4" />}
            disabled={!selectedMemberId}
            loading={checkIn.isPending}
            onClick={() => { checkIn.mutate(selectedMemberId); setMemberSearch(''); setSelectedMemberId(''); }}
          >
            Check in member
          </Button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl bg-surface-900 border border-white/8 p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white">Attendance log</h2>
          <input
            type="date"
            value={selectedDate}
            max={format(new Date(), 'yyyy-MM-dd')}
            onChange={(e) => { setSelectedDate(e.target.value); setLogPage(1); }}
            className="rounded-lg bg-surface-800 border border-white/10 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary-500/50"
          />
        </div>
        <DataTable
          data={isToday ? (todayLogs ?? []) : (attendancePage?.data ?? [])}
          columns={columns}
          loading={isToday ? todayLoading : logLoading}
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
