import { useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { MOCK_MEMBERS, MOCK_TRAINER_CLIENTS, MOCK_SUBSCRIPTIONS, MOCK_STREAKS } from '@/lib/mockData';
import { StreakBadge } from '@/components/ui/StreakBadge';
import { format } from 'date-fns';

function TrainerView() {
  const [search, setSearch] = useState('');
  const filtered = MOCK_TRAINER_CLIENTS.filter((c) =>
    `${c.firstName} ${c.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-stone-900">My Clients</h1>
          <p className="text-sm text-stone-500">8 clients assigned to Priya Nair</p>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 focus-within:border-orange-400 transition-colors shadow-sm">
        <Search className="h-4 w-4 text-stone-400" />
        <input
          type="text"
          placeholder="Search clients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 text-sm text-stone-700 placeholder:text-stone-400 outline-none bg-transparent"
        />
      </div>

      {/* Client cards */}
      <div className="rounded-2xl border border-orange-100 bg-white shadow-sm overflow-hidden">
        <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-6 py-3 border-b border-orange-50 text-xs font-semibold text-stone-400 uppercase tracking-wide">
          <span>Client</span>
          <span></span>
          <span className="text-center">Streak</span>
          <span className="text-center">Plan</span>
          <span className="text-center">Last Seen</span>
        </div>
        <div className="divide-y divide-stone-50">
          {filtered.map((client) => (
            <div key={client.id} className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 items-center px-6 py-4 hover:bg-orange-50 transition-colors">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                client.checkedInToday ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
              }`}>
                {client.firstName[0]}{client.lastName[0]}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-stone-900">{client.firstName} {client.lastName}</p>
                <p className="text-xs text-stone-500">{client.email}</p>
                {client.checkedInToday && (
                  <span className="text-[10px] text-green-600 font-medium">✅ Checked in today</span>
                )}
              </div>
              <div className="text-center">
                <StreakBadge streak={client.streak} size="sm" />
              </div>
              <div className="text-center">
                <span className="text-xs font-medium text-stone-600 bg-stone-100 rounded-full px-2 py-0.5">{client.plan}</span>
              </div>
              <div className="text-center text-xs text-stone-500">
                {format(new Date(client.lastSeen), 'MMM d')}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminView() {
  const [search, setSearch] = useState('');
  const filtered = MOCK_MEMBERS.filter((m) =>
    `${m.firstName} ${m.lastName} ${m.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Members</h1>
          <p className="text-sm text-stone-500">{MOCK_MEMBERS.length} total members</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 transition-colors">
          <UserPlus className="h-4 w-4" />
          Add Member
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 focus-within:border-orange-400 transition-colors shadow-sm">
        <Search className="h-4 w-4 text-stone-400" />
        <input
          type="text"
          placeholder="Search members..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 text-sm text-stone-700 placeholder:text-stone-400 outline-none bg-transparent"
        />
      </div>

      <div className="rounded-2xl border border-orange-100 bg-white shadow-sm overflow-hidden">
        <div className="divide-y divide-stone-50">
          {filtered.map((member) => {
            const streak = MOCK_STREAKS.find((s) => s.memberId === member.id);
            const sub = MOCK_SUBSCRIPTIONS.find((s) => s.memberId === member.id);
            return (
              <div key={member.id} className="flex items-center gap-4 px-6 py-4 hover:bg-orange-50 transition-colors">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  member.isActive ? 'bg-orange-100 text-orange-700' : 'bg-stone-100 text-stone-500'
                }`}>
                  {member.firstName[0]}{member.lastName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-stone-900">{member.firstName} {member.lastName}</p>
                    {!member.isActive && (
                      <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-stone-100 text-stone-500">Inactive</span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500">{member.email}</p>
                </div>
                <div className="hidden md:block">
                  {streak && streak.currentStreak > 0 ? (
                    <StreakBadge streak={streak.currentStreak} size="sm" />
                  ) : (
                    <span className="text-xs text-stone-400">No streak</span>
                  )}
                </div>
                <div className="hidden lg:block text-xs text-stone-500">
                  {sub ? sub.plan?.name : 'No plan'}
                </div>
                <div className={`h-2 w-2 rounded-full shrink-0 ${member.isActive ? 'bg-green-500' : 'bg-stone-300'}`} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Members() {
  const { demoRole } = useAuthStore();
  return demoRole === 'trainer' ? <TrainerView /> : <AdminView />;
}
