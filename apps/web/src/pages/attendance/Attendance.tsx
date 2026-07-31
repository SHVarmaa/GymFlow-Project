import { useState } from 'react';
import { format, subDays } from 'date-fns';
import { CircularRing } from '@/components/ui/CircularRing';
import { StreakBadge } from '@/components/ui/StreakBadge';
import { MOCK_ATTENDANCE_TODAY, MOCK_ATTENDANCE_STATS, MOCK_STREAKS } from '@/lib/mockData';
import { useAuthStore } from '@/stores/authStore';
import { Calendar } from 'lucide-react';

// Generate 28-day calendar of attendance for member view
function generateMemberCalendar() {
  const today = new Date();
  return Array.from({ length: 28 }, (_, i) => {
    const date = subDays(today, 27 - i);
    // Pattern: worked out most days, rest on weekends sometimes
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const worked = !isWeekend || i % 7 < 5;
    return { date, worked, isToday: i === 27 };
  });
}

const calendarDays = generateMemberCalendar();

function AdminTrainerView() {
  const checkedIn = MOCK_ATTENDANCE_TODAY.filter((a) => a.type === 'CHECK_IN');
  const checkedOut = MOCK_ATTENDANCE_TODAY.filter((a) => a.type === 'CHECK_OUT');
  const currentlyIn = checkedIn.length - checkedOut.length;
  const occupancyPct = Math.round((currentlyIn / 34) * 100);

  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  return (
    <div className="p-6 space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <div className="text-xs text-stone-500 mb-1">Today's Check-ins</div>
          <div className="text-3xl font-black text-orange-600">{MOCK_ATTENDANCE_STATS.today}</div>
        </div>
        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
          <div className="text-xs text-stone-500 mb-1">This Week</div>
          <div className="text-3xl font-black text-green-600">{MOCK_ATTENDANCE_STATS.week}</div>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm col-span-2 lg:col-span-1">
          <div className="text-xs text-stone-500 mb-1">This Month</div>
          <div className="text-3xl font-black text-amber-600">{MOCK_ATTENDANCE_STATS.month}</div>
        </div>
      </div>

      {/* Occupancy Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm flex flex-col items-center gap-4">
          <h3 className="text-sm font-semibold text-stone-700 self-start">Live Occupancy</h3>
          <CircularRing value={occupancyPct} size={160} strokeWidth={14} color="#f97316" label={`${occupancyPct}%`} sublabel="of capacity" />
          <p className="text-sm text-stone-500">{currentlyIn} currently inside · capacity 34</p>
        </div>

        {/* Date picker */}
        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-stone-700">View by Date</h3>
            <div className="flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-1.5">
              <Calendar className="h-4 w-4 text-stone-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-sm text-stone-700 outline-none bg-transparent"
              />
            </div>
          </div>
          <div className="text-sm text-stone-500">
            Showing attendance for <span className="font-semibold text-stone-800">{format(new Date(selectedDate + 'T00:00:00'), 'MMMM d, yyyy')}</span>
          </div>
        </div>
      </div>

      {/* Who's here now */}
      <div className="rounded-2xl border border-orange-100 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-orange-50 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-stone-700">Who's Here Now</h3>
          <span className="text-xs font-medium text-green-600 bg-green-50 rounded-full px-3 py-1">
            {currentlyIn} present
          </span>
        </div>
        <div className="divide-y divide-stone-50">
          {MOCK_ATTENDANCE_TODAY.filter((a) => a.type === 'CHECK_IN').map((log) => {
            const checkInTime = format(new Date(log.timestamp), 'h:mm a');
            return (
              <div key={log.id} className="flex items-center gap-4 px-6 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-700">
                  {(log.member as any).firstName?.[0]}{(log.member as any).lastName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-900">
                    {(log.member as any).firstName} {(log.member as any).lastName}
                  </p>
                  <p className="text-xs text-stone-500">{log.method}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-stone-700">{checkInTime}</p>
                  <p className="text-xs text-green-600">✅ Checked In</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MemberView() {
  const memberStreak = MOCK_STREAKS.find((s) => s.memberId === '3');
  const workedDays = calendarDays.filter((d) => d.worked).length;

  return (
    <div className="p-6 space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm text-center">
          <div className="text-3xl font-black text-orange-600">{workedDays}</div>
          <div className="text-xs text-stone-500 mt-1">Days this month</div>
        </div>
        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm text-center">
          <div className="text-3xl font-black text-green-600">{memberStreak?.longestStreak ?? 35}</div>
          <div className="text-xs text-stone-500 mt-1">Best streak</div>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm text-center">
          <div className="text-3xl font-black text-amber-600 flex items-center justify-center gap-1">
            🔥{memberStreak?.currentStreak ?? 21}
          </div>
          <div className="text-xs text-stone-500 mt-1">Current streak</div>
        </div>
      </div>

      {/* Streak Badge */}
      <div className="flex justify-center">
        <StreakBadge streak={memberStreak?.currentStreak ?? 21} size="lg" />
      </div>

      {/* Calendar */}
      <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-stone-700 mb-4">My Attendance Calendar</h3>
        <div className="grid grid-cols-7 gap-2">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <div key={i} className="text-center text-[10px] font-semibold text-stone-400 pb-1">{d}</div>
          ))}
          {calendarDays.map((day, i) => (
            <div
              key={i}
              className={`flex items-center justify-center rounded-full h-9 w-9 mx-auto text-xs font-semibold border-2 ${
                day.isToday
                  ? 'border-orange-500 bg-orange-500 text-white'
                  : day.worked
                  ? 'border-green-400 bg-green-500 text-white'
                  : 'border-stone-200 bg-stone-100 text-stone-400'
              }`}
            >
              {day.isToday ? '🔥' : day.worked ? '✓' : format(day.date, 'd')}
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-stone-500">
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-green-500 inline-block" /> Workout done</span>
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-stone-200 inline-block" /> Rest day</span>
          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-orange-500 inline-block" /> Today</span>
        </div>
      </div>
    </div>
  );
}

export default function Attendance() {
  const { demoRole } = useAuthStore();
  return demoRole === 'member' ? <MemberView /> : <AdminTrainerView />;
}
