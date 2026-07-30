import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'react-native-linear-gradient';
import { router } from 'expo-router';
import { useActiveSession, useUpdateWorkoutSession, useFinishWorkout } from '../../src/hooks/useWorkout';
import { WorkoutExercise, WorkoutSet } from '@gymflow/shared';

// ─── Rest Timer ───────────────────────────────────────────────────────────────
function RestTimer({
  seconds,
  onDone,
}: {
  seconds: number;
  onDone: () => void;
}) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) {
      onDone();
      return;
    }
    const id = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining, onDone]);

  const pct = (remaining / seconds) * 100;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <View style={timer.container}>
      <View style={timer.track}>
        <View style={[timer.fill, { width: `${pct}%` }]} />
      </View>
      <Text style={timer.text}>
        Rest: {mins}:{String(secs).padStart(2, '0')}
      </Text>
      <TouchableOpacity onPress={onDone} style={timer.skipBtn}>
        <Text style={timer.skipText}>Skip Rest</Text>
      </TouchableOpacity>
    </View>
  );
}

const timer = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(59,130,246,0.1)',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.25)',
  },
  track: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 2,
  },
  text: { fontSize: 18, fontWeight: '700', color: '#93c5fd' },
  skipBtn: { paddingVertical: 4, paddingHorizontal: 12 },
  skipText: { fontSize: 13, color: '#3B82F6', fontWeight: '600' },
});

// ─── Set Row ─────────────────────────────────────────────────────────────────
function SetRow({
  setIndex,
  set,
  completed,
  onToggle,
  onUpdate,
}: {
  setIndex: number;
  set: WorkoutSet;
  completed: boolean;
  onToggle: () => void;
  onUpdate: (field: keyof WorkoutSet, value: string) => void;
}) {
  return (
    <View style={[setRow.row, completed && setRow.rowCompleted]}>
      <View style={setRow.setNum}>
        <Text style={setRow.setNumText}>{setIndex + 1}</Text>
      </View>

      <TextInput
        style={setRow.input}
        value={set.reps !== undefined ? String(set.reps) : ''}
        onChangeText={(v) => onUpdate('reps', v)}
        keyboardType="number-pad"
        placeholder="—"
        placeholderTextColor="#4b5563"
        selectionColor="#3B82F6"
        editable={!completed}
      />
      <Text style={setRow.unit}>reps</Text>

      <TextInput
        style={setRow.input}
        value={set.weight !== undefined ? String(set.weight) : ''}
        onChangeText={(v) => onUpdate('weight', v)}
        keyboardType="decimal-pad"
        placeholder="—"
        placeholderTextColor="#4b5563"
        selectionColor="#3B82F6"
        editable={!completed}
      />
      <Text style={setRow.unit}>kg</Text>

      <TouchableOpacity onPress={onToggle} style={[setRow.check, completed && setRow.checkDone]}>
        {completed && <Text style={setRow.checkmark}>✓</Text>}
      </TouchableOpacity>
    </View>
  );
}

const setRow = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  rowCompleted: { opacity: 0.6 },
  setNum: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  setNumText: { color: '#9ca3af', fontSize: 12, fontWeight: '700' },
  input: {
    width: 64,
    height: 38,
    backgroundColor: '#0a0a0f',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    color: '#ffffff',
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
  },
  unit: { fontSize: 12, color: '#6b7280', width: 28 },
  check: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  checkmark: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
});

// ─── Exercise card ────────────────────────────────────────────────────────────
function ExerciseCard({
  exercise,
  completedSets,
  onToggleSet,
  onUpdateSet,
  onAddSet,
  onRestDone,
  activeRest,
}: {
  exercise: WorkoutExercise;
  completedSets: boolean[];
  onToggleSet: (setIdx: number) => void;
  onUpdateSet: (setIdx: number, field: keyof WorkoutSet, value: string) => void;
  onAddSet: () => void;
  onRestDone: () => void;
  activeRest: boolean;
}) {
  const totalSets = exercise.sets.length;
  const doneSets = completedSets.filter(Boolean).length;
  const restSeconds = exercise.sets[0]?.restSeconds ?? 60;

  return (
    <View style={ec.card}>
      <View style={ec.header}>
        <View style={ec.headerLeft}>
          <Text style={ec.name}>{exercise.exercise?.name ?? `Exercise #${exercise.order + 1}`}</Text>
          <Text style={ec.muscle}>{exercise.exercise?.muscleGroup ?? ''}</Text>
        </View>
        <View style={ec.setsBadge}>
          <Text style={ec.setsText}>{doneSets}/{totalSets}</Text>
        </View>
      </View>

      {/* Column headers */}
      <View style={ec.colHeaders}>
        <Text style={[ec.colHead, { width: 28 }]}>Set</Text>
        <Text style={[ec.colHead, { width: 64 }]}>Reps</Text>
        <Text style={[ec.colHead, { width: 28 }]} />
        <Text style={[ec.colHead, { width: 64 }]}>Kg</Text>
        <Text style={[ec.colHead, { width: 28 }]} />
        <Text style={[ec.colHead, { width: 32 }]}>Done</Text>
      </View>

      {exercise.sets.map((s, idx) => (
        <SetRow
          key={idx}
          setIndex={idx}
          set={s}
          completed={completedSets[idx] ?? false}
          onToggle={() => onToggleSet(idx)}
          onUpdate={(field, val) => onUpdateSet(idx, field, val)}
        />
      ))}

      {activeRest && (
        <RestTimer seconds={restSeconds} onDone={onRestDone} />
      )}

      <TouchableOpacity style={ec.addSetBtn} onPress={onAddSet}>
        <Text style={ec.addSetText}>+ Add Set</Text>
      </TouchableOpacity>
    </View>
  );
}

const ec = StyleSheet.create({
  card: {
    backgroundColor: '#111118',
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 },
  headerLeft: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: '700', color: '#ffffff' },
  muscle: { fontSize: 12, color: '#6b7280', textTransform: 'capitalize' },
  setsBadge: {
    backgroundColor: 'rgba(59,130,246,0.15)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  setsText: { fontSize: 13, fontWeight: '700', color: '#3B82F6' },
  colHeaders: { flexDirection: 'row', gap: 8, paddingBottom: 4 },
  colHead: { fontSize: 11, color: '#4b5563', fontWeight: '600', textTransform: 'uppercase' },
  addSetBtn: {
    marginTop: 4,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
  },
  addSetText: { fontSize: 13, color: '#9ca3af', fontWeight: '600' },
});

// ─── Elapsed timer ────────────────────────────────────────────────────────────
function useElapsedTimer(startedAt: string | undefined) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!startedAt) return;
    const start = new Date(startedAt).getTime();
    const update = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// ─── Main screen ──────────────────────────────────────────────────────────────
type ExerciseDraft = {
  exercise: WorkoutExercise;
  completedSets: boolean[];
  activeRest: boolean;
};

export default function ActiveWorkoutScreen() {
  const { data: session, isLoading } = useActiveSession();
  const updateMutation = useUpdateWorkoutSession();
  const finishMutation = useFinishWorkout();

  const elapsedLabel = useElapsedTimer(session?.startedAt);

  // Local state: track per-exercise set completion and edits
  const [drafts, setDrafts] = useState<ExerciseDraft[]>([]);

  useEffect(() => {
    if (!session || drafts.length > 0) return;
    setDrafts(
      session.exercises.map((ex) => ({
        exercise: { ...ex, sets: ex.sets.map((s) => ({ ...s })) },
        completedSets: new Array(ex.sets.length).fill(false) as boolean[],
        activeRest: false,
      })),
    );
  }, [session]);

  const toggleSet = useCallback((exIdx: number, setIdx: number) => {
    setDrafts((prev) => {
      const next = [...prev];
      const draft = { ...next[exIdx] };
      const newCompleted = [...draft.completedSets];
      const wasCompleted = newCompleted[setIdx];
      newCompleted[setIdx] = !wasCompleted;
      draft.completedSets = newCompleted;
      // Trigger rest timer when completing a set
      draft.activeRest = !wasCompleted && setIdx < draft.exercise.sets.length - 1;
      next[exIdx] = draft;
      return next;
    });
  }, []);

  const updateSet = useCallback(
    (exIdx: number, setIdx: number, field: keyof WorkoutSet, value: string) => {
      setDrafts((prev) => {
        const next = [...prev];
        const draft = { ...next[exIdx] };
        const sets = draft.exercise.sets.map((s, i) => {
          if (i !== setIdx) return s;
          const num = parseFloat(value);
          return { ...s, [field]: isNaN(num) ? undefined : num };
        });
        draft.exercise = { ...draft.exercise, sets };
        next[exIdx] = draft;
        return next;
      });
    },
    [],
  );

  const addSet = useCallback((exIdx: number) => {
    setDrafts((prev) => {
      const next = [...prev];
      const draft = { ...next[exIdx] };
      const lastSet = draft.exercise.sets[draft.exercise.sets.length - 1] ?? {};
      draft.exercise = {
        ...draft.exercise,
        sets: [...draft.exercise.sets, { ...lastSet }],
      };
      draft.completedSets = [...draft.completedSets, false];
      next[exIdx] = draft;
      return next;
    });
  }, []);

  const stopRest = useCallback((exIdx: number) => {
    setDrafts((prev) => {
      const next = [...prev];
      next[exIdx] = { ...next[exIdx], activeRest: false };
      return next;
    });
  }, []);

  async function handleFinish() {
    if (!session) return;
    Alert.alert('Finish Workout', 'Are you ready to wrap up this session?', [
      { text: 'Keep Going', style: 'cancel' },
      {
        text: 'Finish',
        style: 'default',
        onPress: async () => {
          // Push final exercise state
          try {
            const exercises = drafts.map((d) => d.exercise);
            await updateMutation.mutateAsync({
              sessionId: session.id,
              exercises,
            });
            await finishMutation.mutateAsync({ sessionId: session.id });
            router.back();
          } catch (err: unknown) {
            Alert.alert('Error', err instanceof Error ? err.message : 'Failed to finish');
          }
        },
      },
    ]);
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#3B82F6" size="large" />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.center}>
        <Text style={styles.noSessionText}>No active session found.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const totalSets = drafts.reduce((acc, d) => acc + d.exercise.sets.length, 0);
  const completedSets = drafts.reduce(
    (acc, d) => acc + d.completedSets.filter(Boolean).length,
    0,
  );
  const pct = totalSets > 0 ? (completedSets / totalSets) * 100 : 0;

  return (
    <LinearGradient colors={['#0a0a0f', '#0d1117']} style={styles.bg}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* ── Top bar ── */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn2}>
            <Text style={styles.backBtn2Text}>‹ Back</Text>
          </TouchableOpacity>
          <View style={styles.timerBadge}>
            <View style={styles.timerDot} />
            <Text style={styles.timerText}>{elapsedLabel}</Text>
          </View>
          <TouchableOpacity
            style={styles.finishBtn}
            onPress={handleFinish}
            disabled={finishMutation.isPending || updateMutation.isPending}
          >
            {finishMutation.isPending ? (
              <ActivityIndicator color="#22C55E" size="small" />
            ) : (
              <Text style={styles.finishBtnText}>Finish</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Progress bar ── */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>
          <Text style={styles.progressLabel}>
            {completedSets}/{totalSets} sets
          </Text>
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {drafts.length === 0 ? (
              <View style={styles.center}>
                <Text style={styles.noSessionText}>
                  No exercises in this session. Add some from the template.
                </Text>
              </View>
            ) : (
              drafts.map((draft, exIdx) => (
                <ExerciseCard
                  key={draft.exercise.exerciseId + String(exIdx)}
                  exercise={draft.exercise}
                  completedSets={draft.completedSets}
                  activeRest={draft.activeRest}
                  onToggleSet={(setIdx) => toggleSet(exIdx, setIdx)}
                  onUpdateSet={(setIdx, field, val) => updateSet(exIdx, setIdx, field, val)}
                  onAddSet={() => addSet(exIdx)}
                  onRestDone={() => stopRest(exIdx)}
                />
              ))
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  noSessionText: { color: '#9ca3af', fontSize: 15 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn2: { padding: 4 },
  backBtn2Text: { color: '#9ca3af', fontSize: 16, fontWeight: '600' },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(34,197,94,0.12)',
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  timerDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#22C55E' },
  timerText: { fontSize: 14, fontWeight: '700', color: '#22C55E' },
  finishBtn: { padding: 4 },
  finishBtnText: { color: '#22C55E', fontSize: 15, fontWeight: '700' },
  progressContainer: {
    paddingHorizontal: 20,
    gap: 4,
    marginBottom: 8,
  },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#22C55E',
    borderRadius: 2,
  },
  progressLabel: { fontSize: 11, color: '#6b7280', textAlign: 'right' },
  scroll: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  backBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(59,130,246,0.15)',
    borderRadius: 12,
  },
  backBtnText: { color: '#3B82F6', fontWeight: '600' },
});
