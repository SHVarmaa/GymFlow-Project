import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Dumbbell, Clock, Search, Trash2, Edit2 } from 'lucide-react';
import { useWorkoutTemplates, useDeleteTemplate } from '@/hooks/useWorkouts';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const MUSCLE_COLORS: Record<string, string> = {
  CHEST: 'bg-red-50 text-red-700',
  BACK: 'bg-blue-50 text-blue-700',
  SHOULDERS: 'bg-orange-50 text-orange-700',
  ARMS: 'bg-yellow-50 text-yellow-700',
  CORE: 'bg-purple-50 text-purple-700',
  LEGS: 'bg-green-50 text-green-700',
  GLUTES: 'bg-pink-50 text-pink-700',
  FULL_BODY: 'bg-cyan-50 text-cyan-700',
  CARDIO: 'bg-emerald-50 text-emerald-700',
};

export default function Templates() {
  const [search, setSearch] = useState('');

  const { data: templates } = useWorkoutTemplates({ search });
  const deleteTemplate = useDeleteTemplate();

  // Collect muscle groups from exercises
  const getMuscleGroups = (exercises: { exercise?: { muscleGroup: string } }[]) => {
    const groups = [...new Set(exercises.map((e) => e.exercise?.muscleGroup).filter(Boolean))];
    return groups as string[];
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Workout templates</h1>
          <p className="text-sm text-gray-500 mt-0.5">Create and manage workout plans</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />}>
          New template
        </Button>
      </div>

      <div>
        <Input
          placeholder="Search templates…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          className="max-w-xs"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(templates ?? []).map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="group rounded-2xl bg-white border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                <Dumbbell className="h-5.5 w-5.5 text-blue-600" />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteTemplate.mutate(t.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <h3 className="font-bold text-gray-900 mb-1">{t.name}</h3>
            {t.description && (
              <p className="text-xs text-gray-400 mb-3 line-clamp-2">{t.description}</p>
            )}
            <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
              <span className="flex items-center gap-1">
                <Dumbbell className="h-3 w-3" /> {t.exercises.length} exercises
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {t.durationMinutes} min
              </span>
              {!t.isPublic && (
                <span className="ml-auto text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Private</span>
              )}
            </div>
            {/* Muscle group pills */}
            <div className="flex flex-wrap gap-1">
              {getMuscleGroups(t.exercises).map((mg) => (
                <span key={mg} className={`text-xs px-2 py-0.5 rounded-full font-medium ${MUSCLE_COLORS[mg] ?? 'bg-gray-100 text-gray-600'}`}>
                  {mg.toLowerCase().replace('_', ' ')}
                </span>
              ))}
            </div>
            {t.tags && t.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {t.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        ))}
        {(templates ?? []).length === 0 && (
          <div className="col-span-3 py-16 text-center text-gray-400">
            No templates found — create your first one!
          </div>
        )}
      </div>
    </div>
  );
}
