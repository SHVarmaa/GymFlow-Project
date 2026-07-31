import { useState } from 'react';
import { Check, Plus, Trash2, Trophy, X } from 'lucide-react';
import { MOCK_EXERCISES } from '@/lib/mockData';

interface SetEntry {
  setNum: number;
  targetReps: number;
  actualReps: number;
  weight: number;
  completed: boolean;
}

interface ExerciseEntry {
  exerciseId: string;
  name: string;
  muscleGroup: string;
  sets: SetEntry[];
}

interface WorkoutLoggerProps {
  templateName?: string;
  initialExercises?: { exerciseId: string; name: string; muscleGroup: string }[];
  onComplete?: (session: { exercises: ExerciseEntry[]; totalSets: number; totalReps: number; totalVolume: number }) => void;
  onClose?: () => void;
}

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

const DEFAULT_EXERCISES = [
  { exerciseId: 'ex1', name: 'Bench Press', muscleGroup: 'CHEST' },
  { exerciseId: 'ex5', name: 'Shoulder Press', muscleGroup: 'SHOULDERS' },
  { exerciseId: 'ex8', name: 'Tricep Dips', muscleGroup: 'ARMS' },
  { exerciseId: 'ex2', name: 'Incline Dumbbell Press', muscleGroup: 'CHEST' },
];

function makeSet(setNum: number): SetEntry {
  return { setNum, targetReps: 10, actualReps: 10, weight: 0, completed: false };
}

export function WorkoutLogger({ templateName = 'Custom Workout', initialExercises = DEFAULT_EXERCISES, onComplete, onClose }: WorkoutLoggerProps) {
  const [exercises, setExercises] = useState<ExerciseEntry[]>(() =>
    initialExercises.map((ex) => ({
      ...ex,
      sets: [makeSet(1), makeSet(2), makeSet(3)],
    }))
  );
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [finished, setFinished] = useState(false);
  const [sessionStats, setSessionStats] = useState({ totalSets: 0, totalReps: 0, totalVolume: 0 });

  const totalSets = exercises.flatMap((e) => e.sets).filter((s) => s.completed).length;
  const totalReps = exercises.flatMap((e) => e.sets).filter((s) => s.completed).reduce((a, s) => a + s.actualReps, 0);
  const totalVolume = exercises.flatMap((e) => e.sets).filter((s) => s.completed).reduce((a, s) => a + s.actualReps * s.weight, 0);

  const updateSet = (exIdx: number, setIdx: number, field: keyof SetEntry, value: number | boolean) => {
    setExercises((prev) => {
      const next = prev.map((ex, ei) => {
        if (ei !== exIdx) return ex;
        const sets = ex.sets.map((s, si) => (si === setIdx ? { ...s, [field]: value } : s));
        return { ...ex, sets };
      });
      return next;
    });
  };

  const addSet = (exIdx: number) => {
    setExercises((prev) =>
      prev.map((ex, ei) => {
        if (ei !== exIdx) return ex;
        const newSet = makeSet(ex.sets.length + 1);
        return { ...ex, sets: [...ex.sets, newSet] };
      })
    );
  };

  const removeSet = (exIdx: number, setIdx: number) => {
    setExercises((prev) =>
      prev.map((ex, ei) => {
        if (ei !== exIdx) return ex;
        const sets = ex.sets.filter((_, si) => si !== setIdx).map((s, i) => ({ ...s, setNum: i + 1 }));
        return { ...ex, sets };
      })
    );
  };

  const removeExercise = (exIdx: number) => {
    setExercises((prev) => prev.filter((_, ei) => ei !== exIdx));
  };

  const addExercise = (ex: { id: string; name: string; muscleGroup: string }) => {
    setExercises((prev) => [
      ...prev,
      { exerciseId: ex.id, name: ex.name, muscleGroup: ex.muscleGroup, sets: [makeSet(1), makeSet(2), makeSet(3)] },
    ]);
    setShowExercisePicker(false);
  };

  const handleFinish = () => {
    const stats = { totalSets, totalReps, totalVolume };
    setSessionStats(stats);
    setFinished(true);
    onComplete?.({ exercises, ...stats });
  };

  if (finished) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="text-6xl mb-4">🏆</div>
        <h2 className="text-2xl font-black text-stone-900 mb-2">Workout Complete!</h2>
        <p className="text-stone-500 mb-6">Great session, Rahul! Your 21-day streak continues 🔥</p>
        <div className="grid grid-cols-3 gap-4 w-full max-w-sm mb-8">
          <div className="rounded-xl bg-orange-50 border border-orange-100 p-4 text-center">
            <div className="text-2xl font-black text-orange-600">{sessionStats.totalSets}</div>
            <div className="text-xs text-stone-500">Sets Done</div>
          </div>
          <div className="rounded-xl bg-green-50 border border-green-100 p-4 text-center">
            <div className="text-2xl font-black text-green-600">{sessionStats.totalReps}</div>
            <div className="text-xs text-stone-500">Total Reps</div>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-100 p-4 text-center">
            <div className="text-2xl font-black text-amber-600">{sessionStats.totalVolume}kg</div>
            <div className="text-xs text-stone-500">Volume</div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-xl bg-orange-500 px-8 py-3 text-sm font-bold text-white hover:bg-orange-600 transition-colors"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-orange-100 bg-white">
        <div>
          <h2 className="text-lg font-bold text-stone-900">{templateName}</h2>
          <p className="text-sm text-stone-500">Log your sets and reps</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-stone-100 text-stone-500">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Running totals */}
      <div className="flex gap-3 px-4 py-3 bg-orange-50 border-b border-orange-100">
        <div className="flex-1 text-center">
          <div className="text-xl font-black text-orange-600">{totalSets}</div>
          <div className="text-xs text-stone-500">Sets Done</div>
        </div>
        <div className="flex-1 text-center">
          <div className="text-xl font-black text-green-600">{totalReps}</div>
          <div className="text-xs text-stone-500">Total Reps</div>
        </div>
        <div className="flex-1 text-center">
          <div className="text-xl font-black text-amber-600">{totalVolume}kg</div>
          <div className="text-xs text-stone-500">Volume</div>
        </div>
      </div>

      {/* Exercises */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {exercises.map((ex, exIdx) => (
          <div key={ex.exerciseId + exIdx} className="rounded-2xl border border-orange-100 bg-white shadow-sm">
            {/* Exercise header */}
            <div className="flex items-center gap-3 p-4 border-b border-orange-50">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-stone-900">{ex.name}</span>
                  <span className={`text-xs rounded-full px-2 py-0.5 font-medium ${MUSCLE_COLORS[ex.muscleGroup] ?? 'bg-stone-100 text-stone-600'}`}>
                    {ex.muscleGroup}
                  </span>
                </div>
              </div>
              <button onClick={() => removeExercise(exIdx)} className="text-stone-400 hover:text-red-500 transition-colors">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Sets */}
            <div className="p-3 space-y-2">
              {/* Header row */}
              <div className="grid grid-cols-[40px_1fr_1fr_36px] gap-2 px-1 text-xs text-stone-400 font-medium">
                <span>Set</span>
                <span>Reps</span>
                <span>Weight (kg)</span>
                <span></span>
              </div>

              {ex.sets.map((set, setIdx) => (
                <div
                  key={setIdx}
                  className={`grid grid-cols-[40px_1fr_1fr_36px] gap-2 items-center rounded-xl px-2 py-2 transition-colors ${
                    set.completed ? 'bg-green-50 border border-green-100' : 'bg-stone-50'
                  }`}
                >
                  <div className="text-sm font-bold text-stone-500 text-center">{set.setNum}</div>
                  <input
                    type="number"
                    min={0}
                    value={set.actualReps}
                    onChange={(e) => updateSet(exIdx, setIdx, 'actualReps', parseInt(e.target.value) || 0)}
                    className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1 text-center text-sm font-medium text-stone-900 outline-none focus:border-orange-400"
                  />
                  <input
                    type="number"
                    min={0}
                    step={2.5}
                    value={set.weight}
                    onChange={(e) => updateSet(exIdx, setIdx, 'weight', parseFloat(e.target.value) || 0)}
                    className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1 text-center text-sm font-medium text-stone-900 outline-none focus:border-orange-400"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateSet(exIdx, setIdx, 'completed', !set.completed)}
                      className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all ${
                        set.completed
                          ? 'border-green-500 bg-green-500 text-white'
                          : 'border-stone-300 text-stone-300 hover:border-orange-400'
                      }`}
                    >
                      {set.completed && <Check className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  {/* remove set button on hover */}
                  <div className="col-span-4 flex justify-end pr-1">
                    {ex.sets.length > 1 && (
                      <button
                        onClick={() => removeSet(exIdx, setIdx)}
                        className="text-[10px] text-stone-400 hover:text-red-500 transition-colors"
                      >
                        remove
                      </button>
                    )}
                  </div>
                </div>
              ))}

              <button
                onClick={() => addSet(exIdx)}
                className="flex w-full items-center justify-center gap-1 rounded-xl border border-dashed border-orange-300 py-2 text-xs font-medium text-orange-500 hover:bg-orange-50 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" /> Add Set
              </button>
            </div>
          </div>
        ))}

        {/* Add exercise */}
        <button
          onClick={() => setShowExercisePicker(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-orange-300 py-4 text-sm font-medium text-orange-500 hover:bg-orange-50 transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Exercise
        </button>

        {showExercisePicker && (
          <div className="rounded-2xl border border-orange-100 bg-white shadow-md overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-orange-50">
              <span className="font-semibold text-stone-900 text-sm">Choose Exercise</span>
              <button onClick={() => setShowExercisePicker(false)} className="text-stone-400 hover:text-stone-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto divide-y divide-stone-50">
              {MOCK_EXERCISES.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => addExercise(ex)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-orange-50 transition-colors"
                >
                  <span className="text-sm font-medium text-stone-900">{ex.name}</span>
                  <span className={`ml-auto text-xs rounded-full px-2 py-0.5 ${MUSCLE_COLORS[ex.muscleGroup] ?? 'bg-stone-100 text-stone-600'}`}>
                    {ex.muscleGroup}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Finish button */}
      <div className="p-4 border-t border-orange-100 bg-white">
        <button
          onClick={handleFinish}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-bold text-white hover:bg-orange-600 transition-colors"
        >
          <Trophy className="h-4 w-4" />
          Finish Workout
        </button>
      </div>
    </div>
  );
}
