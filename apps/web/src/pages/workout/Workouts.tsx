import { useState } from 'react';
import { format } from 'date-fns';
import { Trophy, Clock, Flame, X } from 'lucide-react';
import { WorkoutLogger } from '@/components/workout/WorkoutLogger';
import { MOCK_WORKOUT_SESSIONS, MOCK_TEMPLATES } from '@/lib/mockData';

const GYM_BENCH = 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&q=80';
const GYM_BARBELL = 'https://images.unsplash.com/photo-1544033527-b192daee1f5b?w=800&q=80';
const GYM_RUNNING = 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=800&q=80';
const GYM_WEIGHTS = 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80';
const GYM_YOGA = 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80';

const TEMPLATE_IMAGES: Record<string, string> = {
  tmpl1: GYM_BENCH,
  tmpl2: GYM_BARBELL,
  tmpl3: GYM_WEIGHTS,
  tmpl4: GYM_RUNNING,
  custom: GYM_YOGA,
};

const MUSCLE_COLORS: Record<string, string> = {
  CHEST: 'bg-red-100 text-red-700',
  BACK: 'bg-blue-100 text-blue-700',
  SHOULDERS: 'bg-purple-100 text-purple-700',
  ARMS: 'bg-yellow-100 text-yellow-700',
  LEGS: 'bg-green-100 text-green-700',
  CORE: 'bg-orange-100 text-orange-700',
  GLUTES: 'bg-pink-100 text-pink-700',
  CARDIO: 'bg-teal-100 text-teal-700',
  FULL_BODY: 'bg-indigo-100 text-indigo-700',
};

type TabType = 'sessions' | 'start';

export default function Workouts() {
  const [tab, setTab] = useState<TabType>('sessions');
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);

  const selectedTemplate = activeTemplate
    ? MOCK_TEMPLATES.find((t) => t.id === activeTemplate)
    : null;

  if (activeTemplate) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-orange-100 bg-white">
          <h2 className="text-lg font-bold text-stone-900">{selectedTemplate?.name ?? 'Custom Workout'}</h2>
          <button
            onClick={() => setActiveTemplate(null)}
            className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 transition-colors"
          >
            <X className="h-4 w-4" /> Cancel
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <WorkoutLogger
            templateName={selectedTemplate?.name ?? 'Custom Workout'}
            initialExercises={
              selectedTemplate?.exercises.map((e) => ({
                exerciseId: e.exerciseId,
                name: e.exercise?.name ?? '',
                muscleGroup: e.exercise?.muscleGroup ?? 'FULL_BODY',
              })) ?? []
            }
            onComplete={() => setActiveTemplate(null)}
            onClose={() => setActiveTemplate(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 bg-stone-100 rounded-xl p-1 w-fit">
        {(['sessions', 'start'] as TabType[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t ? 'bg-white text-orange-600 shadow-sm' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            {t === 'sessions' ? 'My Sessions' : 'Start Workout'}
          </button>
        ))}
      </div>

      {tab === 'sessions' && (
        <div className="space-y-4">
          {MOCK_WORKOUT_SESSIONS.slice(0, 6).map((session) => {
            const totalVolume = (session.exercises ?? [])
              .flatMap((e) => e.sets ?? [])
              .reduce((acc, s) => acc + (s.weight ?? 0) * (s.reps ?? 0), 0);

            return (
              <div key={session.id} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">
                      {MOCK_TEMPLATES.find((t) => t.id === session.templateId)?.name ?? 'Workout Session'}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {format(new Date(session.startedAt), 'EEEE, MMMM d')}
                    </p>
                  </div>
                  {session.notes && (
                    <span className="text-xs text-orange-600 bg-orange-50 rounded-full px-2 py-0.5 font-medium">
                      🏆 PR
                    </span>
                  )}
                </div>

                <div className="flex gap-4 mb-3">
                  <div className="flex items-center gap-1.5 text-xs text-stone-500">
                    <Clock className="h-3.5 w-3.5 text-orange-400" />
                    {session.durationMinutes}min
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-stone-500">
                    <Flame className="h-3.5 w-3.5 text-red-400" />
                    {session.caloriesBurned}cal
                  </div>
                  {totalVolume > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-stone-500">
                      <Trophy className="h-3.5 w-3.5 text-amber-400" />
                      {totalVolume}kg volume
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {(session.exercises ?? []).slice(0, 4).map((ex, i) => (
                    <span
                      key={i}
                      className={`text-xs rounded-full px-2 py-0.5 ${MUSCLE_COLORS[ex.exercise?.muscleGroup ?? 'FULL_BODY'] ?? 'bg-stone-100 text-stone-600'}`}
                    >
                      {ex.exercise?.name ?? 'Exercise'}
                    </span>
                  ))}
                  {(session.exercises ?? []).length > 4 && (
                    <span className="text-xs text-stone-400">+{(session.exercises ?? []).length - 4} more</span>
                  )}
                </div>

                {session.notes && (
                  <p className="mt-3 text-xs text-stone-500 italic">"{session.notes}"</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'start' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MOCK_TEMPLATES.map((template) => (
            <button
              key={template.id}
              onClick={() => setActiveTemplate(template.id)}
              className="group relative overflow-hidden rounded-2xl text-left h-48 shadow-md hover:shadow-xl transition-all hover:-translate-y-1"
            >
              {/* Background image */}
              <img
                src={TEMPLATE_IMAGES[template.id] ?? GYM_WEIGHTS}
                alt={template.name}
                className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-base font-bold text-white">{template.name}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-white/70 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {template.durationMinutes}min
                  </span>
                  <span className="text-xs text-white/70">
                    {template.exercises.length} exercises
                  </span>
                </div>
              </div>
            </button>
          ))}

          {/* Custom workout card */}
          <button
            onClick={() => setActiveTemplate('custom')}
            className="group relative overflow-hidden rounded-2xl text-left h-48 shadow-md hover:shadow-xl transition-all hover:-translate-y-1 border-2 border-dashed border-orange-300 bg-orange-50 flex items-center justify-center"
          >
            <div className="text-center">
              <div className="text-4xl mb-2">✏️</div>
              <p className="text-sm font-bold text-orange-700">Custom Workout</p>
              <p className="text-xs text-orange-500 mt-0.5">Build your own</p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
