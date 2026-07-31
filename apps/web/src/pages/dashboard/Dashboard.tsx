import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useAuthStore } from '@/stores/authStore';
import { CircularRing } from '@/components/ui/CircularRing';
import { StreakBadge } from '@/components/ui/StreakBadge';
import { AchievementCard } from '@/components/ui/AchievementCard';
import { InteractiveStat } from '@/components/ui/InteractiveStat';
import { WorkoutLogger } from '@/components/workout/WorkoutLogger';
import {
  MOCK_REVENUE_DATA,
  MOCK_STREAKS,
  MOCK_CLIENT_ARRIVALS,
  MOCK_ACHIEVEMENTS,
  MOCK_TRAINER_CLIENTS,
  MOCK_SUBSCRIPTIONS,
  MOCK_PROGRESS_LOGS,
} from '@/lib/mockData';
import { differenceInDays } from 'date-fns';

// ─── Admin Dashboard ──────────────────────────────────────────────────────────

function AdminDashboard() {
  const sortedStreaks = [...MOCK_STREAKS].sort((a, b) => b.currentStreak - a.currentStreak).slice(0, 5);
  const expiring = MOCK_SUBSCRIPTIONS
    .filter((s) => s.status === 'ACTIVE')
    .map((s) => ({ ...s, daysLeft: differenceInDays(new Date(s.endDate), new Date()) }))
    .filter((s) => s.daysLeft <= 7 && s.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 5);

  const TIMELINE = [
    { time: '09:45', type: 'checkin',      text: 'Casey checked in' },
    { time: '09:32', type: 'subscription', text: 'New subscription: Morgan (3 months)' },
    { time: '09:15', type: 'trainer',      text: 'Sam started training session' },
    { time: '08:55', type: 'payment',      text: 'Payment received: ₹2,499 from Riley' },
    { time: '08:42', type: 'checkin',      text: 'Taylor checked in' },
    { time: '08:30', type: 'open',         text: 'Gym opened' },
  ];

  const DOT_COLOR: Record<string, string> = {
    checkin:      'bg-green-500',
    payment:      'bg-amber-500',
    subscription: 'bg-blue-500',
    trainer:      'bg-indigo-500',
    open:         'bg-gray-400',
  };

  const WEEK_RINGS = [
    { day: 'Mon', value: 45 },
    { day: 'Tue', value: 60 },
    { day: 'Wed', value: 72 },
    { day: 'Thu', value: 55 },
    { day: 'Fri', value: 68 },
  ];

  // Top streak names mapped by memberId
  const STREAK_NAMES: Record<string, string> = {
    '3': 'Casey', '4': 'Morgan', '5': 'Riley', '6': 'Taylor', '7': 'Quinn',
    '8': 'Drew',  '9': 'Blake', '10': 'Avery', '11': 'Charlie', '12': 'Finley',
    '13': 'Harper', '14': 'Reese',
  };
  const STREAK_PLANS: Record<string, string> = {
    '3': 'Annual', '4': 'Monthly', '5': 'Quarterly', '6': 'Monthly', '7': 'Quarterly',
    '8': 'Annual', '9': 'Monthly', '10': 'Quarterly', '11': 'Monthly', '12': 'Annual',
    '13': 'Quarterly', '14': 'Monthly',
  };

  return (
    <div className="p-6 space-y-6">
      {/* Row 1: Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <InteractiveStat icon="🏋️" value={147} label="Active Members"    trend={4}  color="blue" />
        <InteractiveStat icon="📍" value={23}  label="Today's Check-ins" trend={12} color="green" />
        <InteractiveStat icon="💰" value={87450} label="Monthly Revenue" trend={8}  prefix="₹" color="amber" />
        <InteractiveStat icon="⚠️" value={8}  label="Expiring Soon"               color="red" />
      </div>

      {/* Row 2: Attendance Ring + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Attendance Ring */}
        <div className="lg:col-span-1 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Today's Attendance</h3>
          <div className="flex flex-col items-center gap-2">
            <CircularRing value={68} size={160} strokeWidth={14} color="#2563eb" label="68%" sublabel="of capacity" />
            <p className="text-sm text-gray-500">23 of 34 capacity</p>
          </div>
          <div className="mt-4">
            <p className="text-xs text-gray-400 mb-2 text-center">This Week</p>
            <div className="flex justify-center gap-3 flex-wrap">
              {WEEK_RINGS.map((w) => (
                <div key={w.day} className="flex flex-col items-center gap-1">
                  <CircularRing value={w.value} size={44} strokeWidth={5} color="#2563eb" label={`${w.value}%`} />
                  <span className="text-[10px] text-gray-500">{w.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Activity Timeline</h3>
          <div className="space-y-3 overflow-y-auto max-h-64">
            {TIMELINE.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${DOT_COLOR[item.type]}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800">{item.text}</p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{item.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Revenue Chart */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">30-Day Revenue</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_REVENUE_DATA} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
                contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: 12 }}
              />
              <Bar dataKey="amount" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 4: Streaks + Expiring */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Streaks */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Top Streaks 🔥</h3>
          <div className="space-y-3">
            {sortedStreaks.map((s, i) => {
              const name = STREAK_NAMES[s.memberId] ?? 'Member';
              const plan = STREAK_PLANS[s.memberId] ?? 'Monthly';
              return (
                <div key={s.memberId} className="flex items-center gap-3">
                  <span className="w-6 text-center text-sm font-bold text-gray-400">#{i + 1}</span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    {name[0]}
                  </div>
                  <span className="flex-1 text-sm text-gray-800">{name}</span>
                  <StreakBadge streak={s.currentStreak} size="sm" />
                  <span className="text-xs text-gray-400">{plan}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expiring Memberships */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Expiring Memberships ⚠️</h3>
          <div className="space-y-3">
            {expiring.map((s) => (
              <div key={s.id} className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">
                  {(s.member as any).firstName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {(s.member as any).firstName}
                  </p>
                  <p className="text-xs text-gray-500">{s.plan?.name}</p>
                </div>
                <span
                  className={`text-xs font-bold rounded-full px-2 py-0.5 ${
                    s.daysLeft <= 2 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {s.daysLeft}d left
                </span>
              </div>
            ))}
            {expiring.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">No memberships expiring soon</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Trainer Dashboard ────────────────────────────────────────────────────────

function TrainerDashboard() {
  const [showLogger, setShowLogger] = useState(false);

  const checkedIn    = MOCK_CLIENT_ARRIVALS.filter((c) => c.checkedIn);
  const notCheckedIn = MOCK_CLIENT_ARRIVALS.filter((c) => !c.checkedIn);
  const sorted       = [...checkedIn, ...notCheckedIn];
  const topStreaks    = [...MOCK_TRAINER_CLIENTS].sort((a, b) => b.streak - a.streak).slice(0, 5);

  const SESSIONS = [
    { client: 'Riley',  type: 'Strength Training', time: '10:00 AM', status: 'ongoing'  },
    { client: 'Casey',  type: 'HIIT Cardio',        time: '11:00 AM', status: 'upcoming' },
    { client: 'Morgan', type: 'Flexibility',         time: '12:00 PM', status: 'upcoming' },
    { client: 'Taylor', type: 'Weight Training',     time: '02:00 PM', status: 'upcoming' },
  ];

  return (
    <div className="p-6 space-y-6">
      {showLogger && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-lg h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <WorkoutLogger
              templateName="Client Session"
              onComplete={() => setShowLogger(false)}
              onClose={() => setShowLogger(false)}
            />
          </div>
        </div>
      )}

      {/* Row 1: My Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm flex flex-col items-center gap-2">
          <CircularRing value={80} size={100} strokeWidth={10} color="#2563eb" label="8" sublabel="clients" />
          <p className="text-sm text-gray-600 font-medium">My Clients</p>
          <p className="text-xs text-gray-400">8 of 10 capacity</p>
        </div>
        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm flex flex-col items-center gap-2">
          <CircularRing value={62.5} size={100} strokeWidth={10} color="#16a34a" label="5" sublabel="checked" />
          <p className="text-sm text-gray-600 font-medium">Checked In Today</p>
          <p className="text-xs text-gray-400">5 of 8 clients</p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm flex flex-col items-center gap-2">
          <CircularRing value={75} size={100} strokeWidth={10} color="#f59e0b" label="6" sublabel="streaks" />
          <p className="text-sm text-gray-600 font-medium">Active Streaks</p>
          <p className="text-xs text-gray-400">6 clients on a streak</p>
        </div>
      </div>

      {/* Row 2: Client Arrivals */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Client Arrivals Today</h3>
          <span className="text-xs text-gray-400">{checkedIn.length} of {MOCK_CLIENT_ARRIVALS.length} checked in</span>
        </div>
        <div className="divide-y divide-gray-50">
          {sorted.map((client) => (
            <div key={client.memberId} className="flex items-center gap-4 px-6 py-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                {client.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{client.name}</p>
                <StreakBadge streak={client.streak} size="sm" />
              </div>
              <div className="text-right">
                {client.checkedIn ? (
                  <>
                    <p className="text-sm font-medium text-gray-700">{client.checkInTime}</p>
                    <p className="text-xs text-green-600 font-medium">Checked In</p>
                  </>
                ) : (
                  <p className="text-sm text-gray-400">Not yet arrived</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Row 3: Streak Leaderboard + Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Client Streak Leaderboard 🔥</h3>
          <div className="space-y-3">
            {topStreaks.map((c, i) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="w-6 text-sm font-bold text-gray-400">#{i + 1}</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                  {c.firstName[0]}
                </div>
                <span className="flex-1 text-sm text-gray-800">{c.firstName}</span>
                <StreakBadge streak={c.streak} size="sm" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Today's Sessions</h3>
          <div className="space-y-3">
            {SESSIONS.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`h-2 w-2 rounded-full shrink-0 ${s.status === 'ongoing' ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{s.client}</p>
                  <p className="text-xs text-gray-500">{s.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-gray-600">{s.time}</p>
                  <p className={`text-xs ${s.status === 'ongoing' ? 'text-green-600' : 'text-gray-400'}`}>
                    {s.status === 'ongoing' ? 'In progress' : 'Upcoming'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setShowLogger(true)}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
        >
          + Log Session for Client
        </button>
        <button className="rounded-xl bg-white border border-blue-200 px-5 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 transition-colors">
          Mark Attendance
        </button>
        <button className="rounded-xl bg-white border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
          View Progress
        </button>
      </div>
    </div>
  );
}

// ─── Member Dashboard ─────────────────────────────────────────────────────────

function MemberDashboard() {
  const [showLogger, setShowLogger] = useState(false);
  const memberStreak = MOCK_STREAKS.find((s) => s.memberId === '3');
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DONE = [true, true, false, true, true, false, false];

  const weightData = MOCK_PROGRESS_LOGS.map((p) => ({
    date: new Date(p.recordedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: p.weight,
  }));

  return (
    <div className="p-6 space-y-6">
      {showLogger && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-lg h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <WorkoutLogger
              templateName="Push Day"
              onComplete={() => setShowLogger(false)}
              onClose={() => setShowLogger(false)}
            />
          </div>
        </div>
      )}

      {/* Row 1: Hero Card */}
      <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500 p-6 text-white shadow-lg">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-white/80 text-sm mb-1">Good Morning,</p>
            <h2 className="text-2xl font-black">Jordan! 💪</h2>
            <p className="text-white/70 text-sm mt-1">Ready to crush today's workout?</p>
          </div>
          <div className="text-center">
            <div className="text-5xl font-black">{memberStreak?.currentStreak ?? 21}</div>
            <div className="text-white/80 text-sm">🔥 Day Streak</div>
            <div className="text-white/60 text-xs mt-0.5">Best: {memberStreak?.longestStreak ?? 35}</div>
          </div>
          <div className="flex flex-col items-center gap-1">
            <CircularRing value={75} size={90} strokeWidth={9} color="rgba(255,255,255,0.9)" label="75%" sublabel="days left" animated />
            <span className="text-white/80 text-xs">Subscription</span>
          </div>
        </div>
      </div>

      {/* Row 2: Rings */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Goal",   value: 85, color: '#2563eb', sublabel: '85%' },
          { label: 'Weekly Workouts', value: 60, color: '#16a34a', sublabel: '3/5' },
          { label: 'Calorie Goal',    value: 72, color: '#f59e0b', sublabel: '72%' },
          { label: 'Hydration',       value: 80, color: '#8b5cf6', sublabel: '80%' },
        ].map((r) => (
          <div key={r.label} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm flex flex-col items-center gap-2">
            <CircularRing value={r.value} size={90} strokeWidth={9} color={r.color} label={r.sublabel} />
            <p className="text-xs text-gray-500 text-center">{r.label}</p>
          </div>
        ))}
      </div>

      {/* Row 3: Workout + Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Today's Workout */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">Today's Workout 🏋️</h3>
          <p className="text-xs text-gray-400 mb-4">Template: Push Day · Last done 2 days ago</p>
          <div className="space-y-2 mb-4">
            {['Bench Press', 'Shoulder Press', 'Tricep Dips', 'Chest Flyes'].map((ex) => (
              <div key={ex} className="flex items-center gap-2 text-sm text-gray-700">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                {ex}
              </div>
            ))}
          </div>
          <button
            onClick={() => setShowLogger(true)}
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
          >
            Start Workout
          </button>
        </div>

        {/* Achievements */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Achievement Badges 🏆</h3>
          <div className="grid grid-cols-3 gap-3">
            {MOCK_ACHIEVEMENTS.map((a) => (
              <AchievementCard
                key={a.id}
                title={a.title}
                description={a.description}
                icon={a.icon}
                unlockedAt={a.unlockedAt}
                tier={a.tier}
                compact
              />
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Progress + Weekly Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weight Progress */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-700">Weight Progress</h3>
            <div className="flex gap-3 text-xs">
              <span className="text-gray-500">Started: <span className="font-semibold text-gray-800">85kg</span></span>
              <span className="text-green-600 font-semibold">-7kg</span>
            </div>
          </div>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightData}>
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 9, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(v: number) => [`${v}kg`, 'Weight']}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: 11 }}
                />
                <Line type="monotone" dataKey="weight" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3, fill: '#2563eb' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Log */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">This Week's Log</h3>
          <div className="flex justify-between gap-2">
            {DAYS.map((day, i) => {
              const isToday = i === 4;
              const done = DONE[i];
              return (
                <div key={day} className="flex flex-col items-center gap-2">
                  <span className="text-xs text-gray-500">{day}</span>
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                      isToday
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : done
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-200 bg-gray-100 text-gray-400'
                    }`}
                  >
                    {isToday ? '🔥' : done ? '✓' : '–'}
                  </div>
                  {done && !isToday && <span className="text-[9px] text-green-600 font-medium">Done</span>}
                  {isToday          && <span className="text-[9px] text-blue-600 font-medium">Today</span>}
                  {!done && !isToday && <span className="text-[9px] text-gray-400">Rest</span>}
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex justify-center">
            <StreakBadge streak={21} size="md" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function Dashboard() {
  const { demoRole } = useAuthStore();

  if (demoRole === 'trainer') return <TrainerDashboard />;
  if (demoRole === 'member')  return <MemberDashboard />;
  return <AdminDashboard />;
}
