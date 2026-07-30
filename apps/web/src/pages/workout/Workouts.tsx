import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { Play, Dumbbell, Clock, Flame, Plus, X, Check } from 'lucide-react';
import { useWorkoutSessions, useWorkoutTemplates, useStartWorkout, useCompleteWorkout } from '@/hooks/useWorkouts';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { DataTable, type Column } from '@/components/ui/DataTable';
import type { WorkoutSession } from '@gymflow/shared';

function TemplateSelector({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (id: string) => void }) {
  const { data: templates } = useWorkoutTemplates();
  return (
    <Modal open={open} onClose={onClose} title="Choose a template" size="md">
      <div className="space-y-2 max-h-80 overflow-y-auto">
        <button
          onClick={() => onSelect('')}
          className="flex w-full items-center gap-3 rounded-xl p-3 hover:bg-gray-50 transition-colors text-left border border-dashed border-gray-200"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
            <Plus className="h-5 w-5 text-gray-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Blank workout</p>
            <p className="text-xs text-gray-400">Start from scratch</p>
          </div>
        </button>
        {(templates ?? []).map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t.id)}
            className="flex w-full items-center gap-3 rounded-xl p-3 hover:bg-gray-50 transition-colors text-left border border-gray-100"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
              <Dumbbell className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">{t.name}</p>
              <p className="text-xs text-gray-400">{t.exercises.length} exercises · {t.durationMinutes} min</p>
            </div>
          </button>
        ))}
      </div>
    </Modal>
  );
}

export default function Workouts() {
  const navigate = useNavigate();
  const { hasTrainerAccess } = useAuth();
  const [page, setPage] = useState(1);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);

  const { data } = useWorkoutSessions({ page, limit: 20 });
  const startWorkout = useStartWorkout();
  const completeWorkout = useCompleteWorkout();

  const handleStartWorkout = (templateId: string) => {
    setTemplateModalOpen(false);
    startWorkout.mutate(
      { templateId: templateId || undefined, branchId: 'branch1' },
      { onSuccess: (session) => setActiveSession(session) }
    );
  };

  const handleComplete = () => {
    if (!activeSession) return;
    completeWorkout.mutate({ id: activeSession.id }, { onSuccess: () => setActiveSession(null) });
  };

  const columns: Column<WorkoutSession>[] = [
    {
      key: 'startedAt', header: 'Date', sortable: true,
      render: (_, r) => <span className="text-gray-600">{format(new Date(r.startedAt), 'MMM d, yyyy')}</span>,
    },
    {
      key: 'durationMinutes', header: 'Duration',
      render: (_, r) => (
        <span className="flex items-center gap-1.5 text-gray-700">
          <Clock className="h-3.5 w-3.5 text-gray-400" />
          {r.durationMinutes ? `${r.durationMinutes} min` : 'In progress'}
        </span>
      ),
    },
    {
      key: 'caloriesBurned', header: 'Calories',
      render: (_, r) => (
        <span className="flex items-center gap-1.5 text-gray-700">
          <Flame className="h-3.5 w-3.5 text-orange-500" />
          {r.caloriesBurned ?? '—'}
        </span>
      ),
    },
    {
      key: 'exercises', header: 'Exercises',
      render: (_, r) => (
        <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
          {r.exercises.length} exercises
        </span>
      ),
    },
    {
      key: 'notes', header: 'Notes',
      render: (_, r) => <span className="text-gray-400 text-xs truncate max-w-xs">{r.notes ?? '—'}</span>,
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Workouts</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track your training sessions</p>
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
            className="rounded-2xl bg-blue-50 border border-blue-200 p-5 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                <Dumbbell className="h-5 w-5 text-blue-600 animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Workout in progress</p>
                <p className="text-xs text-gray-500">Started {format(new Date(activeSession.startedAt), 'hh:mm a')}</p>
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
        className="rounded-2xl bg-white border border-gray-100 shadow-sm p-5"
      >
        <h2 className="text-sm font-semibold text-gray-900 mb-4">
          {hasTrainerAccess ? 'All sessions' : 'My sessions'}
        </h2>
        <DataTable
          data={data?.data ?? []}
          columns={columns}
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
