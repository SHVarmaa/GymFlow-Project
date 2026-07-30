import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { Play, Dumbbell, Clock, Flame, Plus, X, Check } from 'lucide-react';
import { useWorkoutSessions, useWorkoutTemplates, useStartWorkout, useCompleteWorkout } from '@/hooks/useWorkouts';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { useAuth } from '@/hooks/useAuth';
import type { WorkoutSession, WorkoutTemplate } from '@gymflow/shared';

function TemplateSelector({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (id: string) => void }) {
  const { data: templates } = useWorkoutTemplates();
  return (
    <Modal open={open} onClose={onClose} title="Choose a template" size="md">
      <div className="space-y-2 max-h-80 overflow-y-auto">
        <button
          onClick={() => onSelect('')}
          className="flex w-full items-center gap-3 rounded-xl p-3 hover:bg-white/5 transition-colors text-left border border-dashed border-white/10"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-800">
            <Plus className="h-5 w-5 text-gray-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Blank workout</p>
            <p className="text-xs text-gray-500">Start from scratch</p>
          </div>
        </button>
        {templates?.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t.id)}
            className="flex w-full items-center gap-3 rounded-xl p-3 hover:bg-white/5 transition-colors text-left border border-white/8"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-500/15">
              <Dumbbell className="h-5 w-5 text-primary-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">{t.name}</p>
              <p className="text-xs text-gray-500">{t.exercises.length} exercises · {t.durationMinutes} min</p>
            </div>
          </button>
        ))}
      </div>
    </Modal>
  );
}

export default function Workouts() {
  const navigate = useNavigate();
  const { hasTrainerAccess, user } = useAuth();
  const [page, setPage] = useState(1);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);

  const { data, isLoading } = useWorkoutSessions({ page, limit: 20 });
  const startWorkout = useStartWorkout();
  const completeWorkout = useCompleteWorkout();

  const handleStartWorkout = (templateId: string) => {
    setTemplateModalOpen(false);
    startWorkout.mutate(
      { templateId: templateId || undefined, branchId: user?.branchId ?? '' },
      { onSuccess: (session) => setActiveSession(session) }
    );
  };

  const handleComplete = () => {
    if (!activeSession) return;
    completeWorkout.mutate(
      { id: activeSession.id },
      { onSuccess: () => setActiveSession(null) }
    );
  };

  const columns: Column<WorkoutSession>[] = [
    {
      key: 'startedAt',
      header: 'Date',
      sortable: true,
      render: (_, r) => <span className="text-gray-300">{format(new Date(r.startedAt), 'MMM d, yyyy')}</span>,
    },
    {
      key: 'durationMinutes',
      header: 'Duration',
      render: (_, r) => (
        <span className="flex items-center gap-1.5 text-gray-300">
          <Clock className="h-3.5 w-3.5 text-gray-500" />
          {r.durationMinutes ? `${r.durationMinutes} min` : 'In progress'}
        </span>
      ),
    },
    {
      key: 'caloriesBurned',
      header: 'Calories',
      render: (_, r) => (
        <span className="flex items-center gap-1.5 text-gray-300">
          <Flame className="h-3.5 w-3.5 text-orange-400" />
          {r.caloriesBurned ?? '—'}
        </span>
      ),
    },
    {
      key: 'exercises',
      header: 'Exercises',
      render: (_, r) => <span className="text-gray-400">{r.exercises.length}</span>,
    },
    {
      key: 'notes',
      header: 'Notes',
      render: (_, r) => <span className="text-gray-500 truncate max-w-xs">{r.notes ?? '—'}</span>,
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Workouts</h1>
          <p className="text-sm text-gray-400 mt-0.5">Track your training sessions</p>
        </div>
        <div className="flex gap-2">
          {hasTrainerAccess && (
            <Button variant="secondary" onClick={() => navigate('/workouts/templates')}>
              Templates
            </Button>
          )}
          <Button leftIcon={<Play className="h-4 w-4" />} onClick={() => setTemplateModalOpen(true)}>
            Start workout
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {activeSession && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="rounded-2xl bg-primary-500/10 border border-primary-500/30 p-5 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/20">
                <Dumbbell className="h-5 w-5 text-primary-400 animate-pulse-slow" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Workout in progress</p>
                <p className="text-xs text-gray-400">Started {format(new Date(activeSession.startedAt), 'hh:mm a')}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" leftIcon={<X className="h-4 w-4" />} onClick={() => setActiveSession(null)}>
                Discard
              </Button>
              <Button size="sm" leftIcon={<Check className="h-4 w-4" />} loading={completeWorkout.isPending} onClick={handleComplete}>
                Complete
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-surface-900 border border-white/8 p-5"
      >
        <h2 className="text-sm font-semibold text-white mb-4">
          {hasTrainerAccess ? 'All sessions' : 'My sessions'}
        </h2>
        <DataTable
          data={data?.data ?? []}
          columns={columns}
          loading={isLoading}
          total={data?.total}
          page={page}
          pageSize={20}
          onPageChange={setPage}
          keyExtractor={(r) => r.id}
          emptyMessage="No workout sessions yet — start your first workout!"
        />
      </motion.div>

      <TemplateSelector
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        onSelect={handleStartWorkout}
      />
    </div>
  );
}
