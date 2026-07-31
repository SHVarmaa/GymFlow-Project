import { MOCK_TRAINER_CLIENTS } from '@/lib/mockData';
import { CircularRing } from '@/components/ui/CircularRing';
import { StreakBadge } from '@/components/ui/StreakBadge';

const PLAN_COLORS: Record<string, string> = {
  Monthly:   'bg-blue-100 text-blue-700',
  Quarterly: 'bg-purple-100 text-purple-700',
  Annual:    'bg-green-100 text-green-700',
};

function ClientCard({ client }: { client: typeof MOCK_TRAINER_CLIENTS[number] }) {
  const weekPct = Math.round((client.weeklyCompleted / client.weeklyGoal) * 100);

  return (
    <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-5 hover:shadow-md transition-all duration-200">
      {/* Header: avatar + name + plan */}
      <div className="flex items-start gap-4 mb-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white">
          {client.firstName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-base font-semibold text-gray-900">{client.firstName}</span>
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${PLAN_COLORS[client.plan] ?? 'bg-gray-100 text-gray-700'}`}>
              {client.plan}
            </span>
            {client.checkedInToday && (
              <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                In gym
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-base">🔥</span>
            <span className="text-sm font-bold text-orange-600">{client.streak}</span>
            <span className="text-xs text-gray-400">day streak</span>
          </div>
        </div>
        <div className="shrink-0">
          <CircularRing
            value={weekPct}
            size={52}
            strokeWidth={5}
            color="#2563eb"
            label={`${client.weeklyCompleted}/${client.weeklyGoal}`}
            animated={false}
          />
        </div>
      </div>

      {/* Last check-in */}
      <div className="text-xs text-gray-500 mb-3">
        Last check-in: <span className="font-medium text-gray-700">{client.lastCheckIn}</span>
      </div>

      {/* Weekly progress bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gray-500">This week's sessions</span>
          <span className="text-xs font-semibold text-gray-700">{client.weeklyCompleted}/{client.weeklyGoal}</span>
        </div>
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${weekPct}%` }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button className="flex-1 rounded-xl border border-blue-200 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors">
          View Progress
        </button>
        <button className="flex-1 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors">
          Log Session
        </button>
      </div>
    </div>
  );
}

export default function MyClients() {
  const totalClients = MOCK_TRAINER_CLIENTS.length;
  const activeToday  = MOCK_TRAINER_CLIENTS.filter((c) => c.checkedInToday).length;
  const avgStreak    = Math.round(
    MOCK_TRAINER_CLIENTS.reduce((sum, c) => sum + c.streak, 0) / MOCK_TRAINER_CLIENTS.length
  );

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">My Clients</h1>
        <p className="text-sm text-gray-500 mt-0.5">Track progress and manage sessions for your assigned clients</p>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-4 text-center">
          <div className="text-2xl font-black text-gray-900">{totalClients}</div>
          <div className="text-xs text-gray-500 mt-0.5">Total Clients</div>
        </div>
        <div className="rounded-2xl bg-white border border-green-100 shadow-sm p-4 text-center">
          <div className="text-2xl font-black text-green-600">{activeToday}</div>
          <div className="text-xs text-gray-500 mt-0.5">Active Today</div>
        </div>
        <div className="rounded-2xl bg-white border border-orange-100 shadow-sm p-4 text-center">
          <div className="text-2xl font-black text-orange-600">{avgStreak}</div>
          <div className="text-xs text-gray-500 mt-0.5">Avg Streak (days)</div>
        </div>
      </div>

      {/* Client grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MOCK_TRAINER_CLIENTS.map((client) => (
          <ClientCard key={client.id} client={client} />
        ))}
      </div>
    </div>
  );
}
