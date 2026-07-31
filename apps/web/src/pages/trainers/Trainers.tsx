import { useState } from 'react';
import { ChevronDown, ChevronUp, UserPlus } from 'lucide-react';
import { StreakBadge } from '@/components/ui/StreakBadge';
import { MOCK_TRAINER_CLIENTS } from '@/lib/mockData';

interface TrainerData {
  id: string;
  name: string;
  initials: string;
  sessions: number;
  rating: number;
  specializations: string[];
  clients: { name: string; streak: number; lastSeen: string }[];
}

const TRAINERS: TrainerData[] = [
  {
    id: 't1',
    name: 'Sam',
    initials: 'S',
    sessions: 24,
    rating: 4.9,
    specializations: ['Strength', 'HIIT', 'Functional Training'],
    clients: MOCK_TRAINER_CLIENTS.map((c) => ({
      name: c.firstName,
      streak: c.streak,
      lastSeen: c.checkedInToday ? 'Today' : 'Yesterday',
    })),
  },
  {
    id: 't2',
    name: 'Chris',
    initials: 'C',
    sessions: 18,
    rating: 4.7,
    specializations: ['Cardio', 'Yoga', 'Flexibility'],
    clients: [
      { name: 'Finley',  streak: 12, lastSeen: 'Today'     },
      { name: 'Harper',  streak: 9,  lastSeen: 'Today'     },
      { name: 'Charlie', streak: 0,  lastSeen: '3 days ago' },
      { name: 'Reese',   streak: 25, lastSeen: 'Today'     },
      { name: 'Taylor',  streak: 7,  lastSeen: 'Yesterday' },
      { name: 'Quinn',   streak: 15, lastSeen: 'Today'     },
    ],
  },
  {
    id: 't3',
    name: 'Morgan',
    initials: 'M',
    sessions: 21,
    rating: 4.8,
    specializations: ['CrossFit', 'Nutrition', 'Olympic Lifting'],
    clients: [
      { name: 'Blake',  streak: 3,  lastSeen: 'Yesterday' },
      { name: 'Avery',  streak: 18, lastSeen: 'Today'     },
      { name: 'Jordan', streak: 21, lastSeen: 'Today'     },
      { name: 'Casey',  streak: 14, lastSeen: 'Today'     },
      { name: 'Drew',   streak: 45, lastSeen: 'Yesterday' },
      { name: 'Riley',  streak: 30, lastSeen: 'Today'     },
      { name: 'Morgan', streak: 8,  lastSeen: 'Today'     },
    ],
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`h-3.5 w-3.5 ${star <= Math.round(rating) ? 'text-amber-400' : 'text-gray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-xs font-semibold text-gray-700 ml-0.5">{rating}</span>
    </div>
  );
}

function TrainerCard({ trainer }: { trainer: TrainerData }) {
  const [showClients, setShowClients] = useState(false);

  return (
    <div className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-all duration-200">
      {/* Card header */}
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          {/* Avatar */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-green-600 text-xl font-bold text-white">
            {trainer.initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-lg font-bold text-gray-900">{trainer.name}</span>
              <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                Certified Trainer
              </span>
            </div>
            <StarRating rating={trainer.rating} />
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="rounded-xl bg-gray-50 p-3 text-center">
            <div className="text-xl font-black text-gray-900">{trainer.clients.length}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">Clients</div>
          </div>
          <div className="rounded-xl bg-blue-50 p-3 text-center">
            <div className="text-xl font-black text-blue-700">{trainer.sessions}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">Sessions/mo</div>
          </div>
          <div className="rounded-xl bg-amber-50 p-3 text-center">
            <div className="text-xl font-black text-amber-700">{trainer.rating}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">Avg Rating</div>
          </div>
        </div>

        {/* Specializations */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {trainer.specializations.map((spec) => (
            <span
              key={spec}
              className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
            >
              {spec}
            </span>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <button className="flex-1 rounded-xl border border-gray-200 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
            View Details
          </button>
          <button className="flex-1 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors">
            Manage Clients
          </button>
        </div>
      </div>

      {/* Expandable client list */}
      <div className="border-t border-gray-100">
        <button
          onClick={() => setShowClients((v) => !v)}
          className="w-full flex items-center justify-between px-6 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <span>View Clients ({trainer.clients.length})</span>
          {showClients ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showClients && (
          <div className="divide-y divide-gray-50 border-t border-gray-100">
            {trainer.clients.map((client, i) => (
              <div key={i} className="flex items-center gap-3 px-6 py-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">
                  {client.name[0]}
                </div>
                <span className="flex-1 text-sm text-gray-800">{client.name}</span>
                <StreakBadge streak={client.streak} size="sm" />
                <span className="text-xs text-gray-400">{client.lastSeen}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Trainers() {
  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Trainers</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your certified trainers and their client assignments</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-sm">
          <UserPlus className="h-4 w-4" />
          Add Trainer
        </button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-4 text-center">
          <div className="text-2xl font-black text-gray-900">{TRAINERS.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Active Trainers</div>
        </div>
        <div className="rounded-2xl bg-white border border-blue-100 shadow-sm p-4 text-center">
          <div className="text-2xl font-black text-blue-600">
            {TRAINERS.reduce((sum, t) => sum + t.clients.length, 0)}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Total Clients</div>
        </div>
        <div className="rounded-2xl bg-white border border-amber-100 shadow-sm p-4 text-center">
          <div className="text-2xl font-black text-amber-600">
            {(TRAINERS.reduce((sum, t) => sum + t.rating, 0) / TRAINERS.length).toFixed(1)}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Avg Rating</div>
        </div>
      </div>

      {/* Trainer grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TRAINERS.map((trainer) => (
          <TrainerCard key={trainer.id} trainer={trainer} />
        ))}
      </div>
    </div>
  );
}
