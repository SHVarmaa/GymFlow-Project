import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Tabs from '@radix-ui/react-tabs';
import { format } from 'date-fns';
import { ArrowLeft, ScanLine, Edit2, MessageSquare, Calendar, Phone, Mail } from 'lucide-react';
import { useMember } from '@/hooks/useMembers';
import { useMemberSubscription } from '@/hooks/useSubscriptions';
import { useAttendance } from '@/hooks/useAttendance';
import { useProgressLogs } from '@/hooks/useProgress';
import { useWorkoutSessions } from '@/hooks/useWorkouts';
import { useCheckIn } from '@/hooks/useAttendance';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable, type Column } from '@/components/ui/DataTable';
import type { AttendanceLog, ProgressLog, WorkoutSession } from '@gymflow/shared';

const tabClass = (active: boolean) =>
  `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${active ? 'bg-primary-500/15 text-primary-400' : 'text-gray-400 hover:text-gray-200'}`;

export default function MemberProfile() {
  const { memberId = '' } = useParams();
  const navigate = useNavigate();
  const checkIn = useCheckIn();

  const { data: member, isLoading } = useMember(memberId);
  const { data: subscriptions } = useMemberSubscription(memberId);
  const { data: attendance } = useAttendance({ memberId, limit: 10 });
  const { data: progressLogs } = useProgressLogs(memberId);
  const { data: workouts } = useWorkoutSessions({ limit: 10 });

  const attendanceCols: Column<AttendanceLog>[] = [
    { key: 'type', header: 'Type', render: (_, r) => <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${r.type === 'CHECK_IN' ? 'bg-green-500/15 text-green-400' : 'bg-orange-500/15 text-orange-400'}`}>{r.type === 'CHECK_IN' ? 'Check-in' : 'Check-out'}</span> },
    { key: 'timestamp', header: 'Time', render: (_, r) => <span className="text-gray-400">{format(new Date(r.timestamp), 'MMM d, hh:mm a')}</span> },
    { key: 'method', header: 'Method', render: (_, r) => <span className="text-xs text-gray-500 capitalize">{r.method.toLowerCase()}</span> },
  ];

  const progressCols: Column<ProgressLog>[] = [
    { key: 'recordedAt', header: 'Date', render: (_, r) => <span className="text-gray-400">{format(new Date(r.recordedAt), 'MMM d, yyyy')}</span> },
    { key: 'weight', header: 'Weight', render: (_, r) => <span className="text-white">{r.weight ? `${r.weight} kg` : '—'}</span> },
    { key: 'bmi', header: 'BMI', render: (_, r) => <span className="text-white">{r.bmi?.toFixed(1) ?? '—'}</span> },
    { key: 'bodyFatPercent', header: 'Body fat', render: (_, r) => <span className="text-white">{r.bodyFatPercent ? `${r.bodyFatPercent}%` : '—'}</span> },
  ];

  const workoutCols: Column<WorkoutSession>[] = [
    { key: 'startedAt', header: 'Date', render: (_, r) => <span className="text-gray-400">{format(new Date(r.startedAt), 'MMM d, yyyy')}</span> },
    { key: 'durationMinutes', header: 'Duration', render: (_, r) => <span className="text-white">{r.durationMinutes ? `${r.durationMinutes} min` : 'In progress'}</span> },
    { key: 'caloriesBurned', header: 'Calories', render: (_, r) => <span className="text-white">{r.caloriesBurned ?? '—'}</span> },
  ];

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse">
        <div className="h-8 w-32 bg-surface-800 rounded" />
        <div className="h-40 rounded-2xl bg-surface-800" />
      </div>
    );
  }

  if (!member) return null;

  const activeSub = subscriptions?.[0];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-surface-900 border border-white/8 p-6"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Avatar src={member.photoUrl} firstName={member.firstName} lastName={member.lastName} size="xl" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <h1 className="text-xl font-bold text-white">{member.firstName} {member.lastName}</h1>
              <Badge status={member.isActive ? 'ACTIVE' : 'INACTIVE'} dot />
              <span className="text-xs text-gray-500 bg-surface-800 px-2 py-0.5 rounded-full capitalize">
                {member.role.toLowerCase().replace('_', ' ')}
              </span>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-gray-400 mt-2">
              {member.email && (
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> {member.email}
                </span>
              )}
              {member.phone && (
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> {member.phone}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> Joined {format(new Date(member.joinedAt), 'MMM d, yyyy')}
              </span>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<ScanLine className="h-4 w-4" />}
              loading={checkIn.isPending}
              onClick={() => checkIn.mutate(member.id)}
            >
              Check in
            </Button>
            <Button variant="secondary" size="sm" leftIcon={<Edit2 className="h-4 w-4" />}>Edit</Button>
            <Button variant="ghost" size="sm" leftIcon={<MessageSquare className="h-4 w-4" />}>Message</Button>
          </div>
        </div>
      </motion.div>

      <Tabs.Root defaultValue="overview">
        <Tabs.List className="flex gap-1 bg-surface-900 rounded-xl p-1 border border-white/8 overflow-x-auto">
          {['overview', 'subscription', 'attendance', 'progress', 'workouts'].map((t) => (
            <Tabs.Trigger key={t} value={t} asChild>
              <button className="shrink-0 px-4 py-2 text-sm font-medium rounded-lg transition-colors text-gray-400 data-[state=active]:bg-primary-500/15 data-[state=active]:text-primary-400 capitalize">
                {t}
              </button>
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="overview" className="mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Height', value: member.height ? `${member.height} cm` : '—' },
              { label: 'Weight', value: member.weight ? `${member.weight} kg` : '—' },
              { label: 'Blood group', value: member.bloodGroup ?? '—' },
              { label: 'Gender', value: member.gender?.toLowerCase().replace('_', ' ') ?? '—' },
              { label: 'Date of birth', value: member.dateOfBirth ? format(new Date(member.dateOfBirth), 'MMM d, yyyy') : '—' },
              { label: 'Emergency contact', value: member.emergencyContact ?? '—' },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl bg-surface-900 border border-white/8 p-4">
                <p className="text-xs text-gray-500 mb-1">{label}</p>
                <p className="text-sm font-medium text-white capitalize">{value}</p>
              </div>
            ))}
          </div>
        </Tabs.Content>

        <Tabs.Content value="subscription" className="mt-4">
          {activeSub ? (
            <div className="rounded-2xl bg-surface-900 border border-white/8 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">{activeSub.plan?.name ?? 'Subscription'}</h3>
                <Badge status={activeSub.status} dot />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Start date', value: format(new Date(activeSub.startDate), 'MMM d, yyyy') },
                  { label: 'End date', value: format(new Date(activeSub.endDate), 'MMM d, yyyy') },
                  { label: 'Price', value: activeSub.plan?.price ? `₹${activeSub.plan.price}` : '—' },
                  { label: 'Auto-renew', value: activeSub.autoRenew ? 'Yes' : 'No' },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-gray-500 mb-1">{label}</p>
                    <p className="text-sm font-medium text-white">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-surface-900 border border-white/8 p-10 text-center text-gray-500">
              No active subscription
            </div>
          )}
        </Tabs.Content>

        <Tabs.Content value="attendance" className="mt-4">
          <div className="rounded-2xl bg-surface-900 border border-white/8 p-5">
            <DataTable
              data={attendance?.data ?? []}
              columns={attendanceCols}
              keyExtractor={(r) => r.id}
              emptyMessage="No attendance records"
            />
          </div>
        </Tabs.Content>

        <Tabs.Content value="progress" className="mt-4">
          <div className="rounded-2xl bg-surface-900 border border-white/8 p-5">
            <DataTable
              data={progressLogs ?? []}
              columns={progressCols}
              keyExtractor={(r) => r.id}
              emptyMessage="No progress records"
            />
          </div>
        </Tabs.Content>

        <Tabs.Content value="workouts" className="mt-4">
          <div className="rounded-2xl bg-surface-900 border border-white/8 p-5">
            <DataTable
              data={workouts?.data ?? []}
              columns={workoutCols}
              keyExtractor={(r) => r.id}
              emptyMessage="No workout sessions"
            />
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
