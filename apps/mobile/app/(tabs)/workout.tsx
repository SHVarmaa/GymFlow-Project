import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'react-native-linear-gradient';
import { router } from 'expo-router';
import { format, parseISO } from 'date-fns';
import { useAuthStore } from '../../src/stores/authStore';
import {
  useRecentSessions,
  useActiveSession,
  useWorkoutTemplates,
  useStartWorkout,
} from '../../src/hooks/useWorkout';
import { GradientCard } from '../../src/components/ui/GradientCard';
import { WorkoutTemplate, WorkoutSession } from '@gymflow/shared';

// ─── Template selector bottom sheet ──────────────────────────────────────────
function TemplateSheet({
  visible,
  onClose,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  onSelect: (template: WorkoutTemplate | null) => void;
}) {
  const { data: templates = [], isLoading } = useWorkoutTemplates();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={sheet.overlay}>
        <TouchableOpacity style={sheet.backdrop} onPress={onClose} activeOpacity={1} />
        <View style={sheet.container}>
          <View style={sheet.handle} />
          <Text style={sheet.title}>Choose a Template</Text>
          <Text style={sheet.subtitle}>Or start a blank session</Text>

          <TouchableOpacity style={sheet.blankBtn} onPress={() => onSelect(null)} activeOpacity={0.8}>
            <Text style={sheet.blankBtnIcon}>⚡</Text>
            <View>
              <Text style={sheet.blankBtnTitle}>Blank Session</Text>
              <Text style={sheet.blankBtnSub}>Start without a template</Text>
            </View>
          </TouchableOpacity>

          {isLoading ? (
            <ActivityIndicator color="#3B82F6" style={{ marginTop: 24 }} />
          ) : (
            <FlatList
              data={templates}
              keyExtractor={(t) => t.id}
              style={{ maxHeight: 320 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item: t }) => (
                <TouchableOpacity
                  style={sheet.templateRow}
                  onPress={() => onSelect(t)}
                  activeOpacity={0.75}
                >
                  <View style={sheet.templateLeft}>
                    <Text style={sheet.templateName}>{t.name}</Text>
                    <Text style={sheet.templateMeta}>
                      {t.exercises.length} exercise{t.exercises.length !== 1 ? 's' : ''} ·{' '}
                      ~{t.durationMinutes} min
                    </Text>
                  </View>
                  <Text style={sheet.chevron}>›</Text>
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={sheet.sep} />}
              ListEmptyComponent={
                <Text style={sheet.emptyText}>No templates available.</Text>
              }
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const sheet = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
  container: {
    backgroundColor: '#111118',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 12,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#374151',
    marginBottom: 8,
  },
  title: { fontSize: 20, fontWeight: '700', color: '#ffffff' },
  subtitle: { fontSize: 13, color: '#9ca3af', marginTop: -4 },
  blankBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(59,130,246,0.1)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.25)',
  },
  blankBtnIcon: { fontSize: 28 },
  blankBtnTitle: { fontSize: 15, fontWeight: '700', color: '#ffffff' },
  blankBtnSub: { fontSize: 12, color: '#9ca3af' },
  templateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  templateLeft: { flex: 1, gap: 3 },
  templateName: { fontSize: 15, fontWeight: '600', color: '#e5e7eb' },
  templateMeta: { fontSize: 12, color: '#6b7280' },
  chevron: { color: '#4b5563', fontSize: 20 },
  sep: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)' },
  emptyText: { fontSize: 14, color: '#6b7280', textAlign: 'center', paddingVertical: 16 },
});

// ─── Session card ─────────────────────────────────────────────────────────────
function SessionCard({ session }: { session: WorkoutSession }) {
  const isActive = !session.completedAt;
  return (
    <TouchableOpacity
      style={sc.card}
      activeOpacity={0.8}
      onPress={() => isActive && router.push('/workout/active')}
    >
      <View style={sc.row}>
        <View style={sc.left}>
          <Text style={sc.date}>
            {format(parseISO(session.startedAt), 'EEE, MMM d · h:mm a')}
          </Text>
          <Text style={sc.exercises}>
            {session.exercises.length} exercise{session.exercises.length !== 1 ? 's' : ''}
            {session.durationMinutes ? ` · ${session.durationMinutes} min` : ''}
          </Text>
        </View>
        {isActive ? (
          <View style={sc.activeBadge}>
            <View style={sc.activeDot} />
            <Text style={sc.activeBadgeText}>Active</Text>
          </View>
        ) : (
          session.caloriesBurned ? (
            <Text style={sc.cal}>{session.caloriesBurned} kcal</Text>
          ) : null
        )}
      </View>
    </TouchableOpacity>
  );
}

const sc = StyleSheet.create({
  card: {
    backgroundColor: '#111118',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  left: { flex: 1, gap: 4 },
  date: { fontSize: 14, fontWeight: '600', color: '#e5e7eb' },
  exercises: { fontSize: 12, color: '#6b7280' },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(34,197,94,0.15)',
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  activeDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#22C55E' },
  activeBadgeText: { fontSize: 12, fontWeight: '700', color: '#22C55E' },
  cal: { fontSize: 13, color: '#22C55E', fontWeight: '600' },
});

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function WorkoutScreen() {
  const jwtPayload = useAuthStore((s) => s.jwtPayload);
  const branchId = jwtPayload?.branchId ?? '';

  const [sheetOpen, setSheetOpen] = useState(false);

  const { data: activeSession } = useActiveSession();
  const { data: sessions = [], isLoading: loadingSessions } = useRecentSessions(7);
  const startMutation = useStartWorkout();

  const handleSelectTemplate = useCallback(
    async (template: WorkoutTemplate | null) => {
      setSheetOpen(false);
      try {
        await startMutation.mutateAsync({
          templateId: template?.id,
          branchId,
        });
        router.push('/workout/active');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to start workout';
        Alert.alert('Error', msg);
      }
    },
    [branchId, startMutation],
  );

  return (
    <LinearGradient colors={['#0a0a0f', '#0d1117']} style={styles.bg}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.headerBar}>
          <Text style={styles.headerTitle}>Workout</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Active session banner ── */}
          {activeSession ? (
            <GradientCard
              colors={['#14532d', '#0d2818']}
              onPress={() => router.push('/workout/active')}
            >
              <View style={styles.activeBanner}>
                <View style={styles.activeBannerDot} />
                <View style={styles.activeBannerInfo}>
                  <Text style={styles.activeBannerTitle}>Workout in Progress</Text>
                  <Text style={styles.activeBannerSub}>
                    Started {format(parseISO(activeSession.startedAt), 'h:mm a')} ·{' '}
                    {activeSession.exercises.length} exercises
                  </Text>
                </View>
                <Text style={styles.activeBannerChevron}>›</Text>
              </View>
            </GradientCard>
          ) : null}

          {/* ── Start workout button ── */}
          {!activeSession ? (
            <TouchableOpacity
              style={styles.startBtn}
              onPress={() => setSheetOpen(true)}
              disabled={startMutation.isPending}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#3B82F6', '#2563EB']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.startBtnGradient}
              >
                {startMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text style={styles.startBtnIcon}>⚡</Text>
                    <Text style={styles.startBtnText}>Start Workout</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          ) : null}

          {/* ── Recent sessions ── */}
          <Text style={styles.sectionTitle}>Recent Sessions</Text>
          {loadingSessions ? (
            <ActivityIndicator color="#3B82F6" />
          ) : sessions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🏋️</Text>
              <Text style={styles.emptyTitle}>No sessions yet</Text>
              <Text style={styles.emptyBody}>Complete your first workout to see it here.</Text>
            </View>
          ) : (
            <View style={styles.sessionsList}>
              {sessions.map((s) => (
                <SessionCard key={s.id} session={s} />
              ))}
            </View>
          )}
        </ScrollView>

        <TemplateSheet
          visible={sheetOpen}
          onClose={() => setSheetOpen(false)}
          onSelect={handleSelectTemplate}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  headerBar: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
  scroll: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activeBannerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22C55E',
  },
  activeBannerInfo: { flex: 1, gap: 3 },
  activeBannerTitle: { fontSize: 15, fontWeight: '700', color: '#86efac' },
  activeBannerSub: { fontSize: 12, color: '#4ade80' },
  activeBannerChevron: { color: '#4ade80', fontSize: 20 },
  startBtn: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  startBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 60,
  },
  startBtnIcon: { fontSize: 22 },
  startBtnText: { fontSize: 18, fontWeight: '800', color: '#ffffff', letterSpacing: -0.3 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#f3f4f6', letterSpacing: -0.2 },
  sessionsList: { gap: 10 },
  emptyState: { alignItems: 'center', gap: 8, paddingVertical: 24 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#e5e7eb' },
  emptyBody: { fontSize: 13, color: '#6b7280', textAlign: 'center' },
});
