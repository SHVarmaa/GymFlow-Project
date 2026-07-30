import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Dumbbell, Clock, Search, Trash2, Edit2, GripVertical } from 'lucide-react';
import { useWorkoutTemplates, useCreateTemplate, useDeleteTemplate, useExercises } from '@/hooks/useWorkouts';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import type { WorkoutTemplate, WorkoutExercise, MuscleGroup } from '@gymflow/shared';

const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  CHEST: 'bg-red-500/15 text-red-400',
  BACK: 'bg-blue-500/15 text-blue-400',
  SHOULDERS: 'bg-orange-500/15 text-orange-400',
  ARMS: 'bg-yellow-500/15 text-yellow-400',
  CORE: 'bg-purple-500/15 text-purple-400',
  LEGS: 'bg-green-500/15 text-green-400',
  GLUTES: 'bg-pink-500/15 text-pink-400',
  FULL_BODY: 'bg-cyan-500/15 text-cyan-400',
  CARDIO: 'bg-accent-500/15 text-accent-400',
};

function TemplateModal({
  open,
  onClose,
  template,
}: {
  open: boolean;
  onClose: () => void;
  template?: WorkoutTemplate;
}) {
  const [name, setName] = useState(template?.name ?? '');
  const [description, setDescription] = useState(template?.description ?? '');
  const [duration, setDuration] = useState(template?.durationMinutes ?? 60);
  const [exercises, setExercises] = useState<WorkoutExercise[]>(template?.exercises ?? []);
  const [exSearch, setExSearch] = useState('');
  const [isPublic, setIsPublic] = useState(template?.isPublic ?? false);

  const createTemplate = useCreateTemplate();
  const { data: exerciseResults } = useExercises(exSearch);

  const addExercise = (exerciseId: string) => {
    setExercises((prev) => [
      ...prev,
      { exerciseId, sets: [{ reps: 10, weight: 0, restSeconds: 60 }], order: prev.length },
    ]);
    setExSearch('');
  };

  const removeExercise = (idx: number) =>
    setExercises((prev) => prev.filter((_, i) => i !== idx).map((e, i) => ({ ...e, order: i })));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTemplate.mutate(
      { name, description, durationMinutes: duration, exercises, isPublic, tags: [] },
      { onSuccess: onClose }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={template ? 'Edit template' : 'Create template'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="Template name" value={name} onChange={(e) => setName(e.target.value)} required className="col-span-2" />
          <Input
            label="Duration (min)"
            type="number"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-300">Visibility</label>
            <select
              value={isPublic ? 'public' : 'private'}
              onChange={(e) => setIsPublic(e.target.value === 'public')}
              className="rounded-xl bg-surface-800 border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none"
            >
              <option value="private">Private</option>
              <option value="public">Public</option>
            </select>
          </div>
        </div>
        <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />

        <div>
          <label className="text-sm font-medium text-gray-300 mb-2 block">Exercises ({exercises.length})</label>
          <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
            {exercises.map((ex, i) => (
              <div key={i} className="flex items-center gap-2 rounded-xl bg-surface-800 border border-white/8 px-3 py-2">
                <GripVertical className="h-4 w-4 text-gray-600 cursor-grab" />
                <span className="flex-1 text-sm text-gray-300">{ex.exercise?.name ?? ex.exerciseId}</span>
                <span className="text-xs text-gray-500">{ex.sets.length} sets</span>
                <button type="button" onClick={() => removeExercise(i)} className="text-gray-600 hover:text-red-400 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="relative">
            <Input
              placeholder="Search exercises to add…"
              value={exSearch}
              onChange={(e) => setExSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
            {exSearch && exerciseResults && exerciseResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 rounded-xl bg-surface-800 border border-white/10 shadow-glass overflow-hidden z-10 max-h-40 overflow-y-auto">
                {exerciseResults.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => addExercise(ex.id)}
                    className="flex items-center gap-2 w-full px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
                  >
                    <span className="text-sm text-gray-200">{ex.name}</span>
                    <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${MUSCLE_COLORS[ex.muscleGroup]}`}>
                      {ex.muscleGroup.toLowerCase()}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={createTemplate.isPending} disabled={!name}>
            {template ? 'Save changes' : 'Create template'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Templates() {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const { data: templates, isLoading } = useWorkoutTemplates({ search });
  const deleteTemplate = useDeleteTemplate();

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Workout templates</h1>
          <p className="text-sm text-gray-400 mt-0.5">Create and manage workout plans</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
          New template
        </Button>
      </div>

      <div className="mb-2">
        <Input
          placeholder="Search templates…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          className="max-w-xs"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-surface-900 border border-white/8 p-5 animate-pulse">
              <div className="h-5 bg-surface-800 rounded w-2/3 mb-3" />
              <div className="h-3 bg-surface-800 rounded w-full mb-2" />
              <div className="h-3 bg-surface-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates?.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group rounded-2xl bg-surface-900 border border-white/8 p-5 hover:border-white/15 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/15">
                  <Dumbbell className="h-5 w-5 text-primary-400" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => deleteTemplate.mutate(t.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-white mb-1">{t.name}</h3>
              {t.description && <p className="text-xs text-gray-500 mb-3 line-clamp-2">{t.description}</p>}
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Dumbbell className="h-3 w-3" /> {t.exercises.length} exercises
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {t.durationMinutes} min
                </span>
                {!t.isPublic && (
                  <span className="ml-auto text-gray-600">Private</span>
                )}
              </div>
              {t.tags && t.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {t.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-surface-800 text-gray-400">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
          {templates?.length === 0 && (
            <div className="col-span-3 py-16 text-center text-gray-500">
              No templates yet — create your first one!
            </div>
          )}
        </div>
      )}

      <TemplateModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
