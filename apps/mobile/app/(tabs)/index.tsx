import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'react-native-linear-gradient';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { format, differenceInDays, parseISO } from 'date-fns';

import { useAuthStore } from '../../src/stores/authStore';
import { GradientCard, DangerCard } from '../../src/components/ui/GradientCard';
import { StatsRow } from '../../src/components/ui/StatsRow';
import { useTodayAttendance } from '../../src/hooks/useAttendance';
import { useRecentSessions } from '../../src/hooks/useWorkout';
import api from '../../src/lib/api';
import { ApiResponse, MemberSubscription, WorkoutSession } from '@gymflow/shared';

// ─── Data fetching ────────────────────────────────────────────────────────────
function useSubscription() {
  return useQuery({
    queryKey: ['subscription', 'active'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<MemberSubscription>>('/subscriptions/active');
      return data.data ?? null;
    },
  });
}

// ─── Quick action button ──────────────────────────────────────────────────────
function QuickAction({
  emoji,
  label,
  onPress,
  color = '#3B82F6',
}: {
  emoji: string;
  label: string;
  onPress: () => void;
  color?: string;
}) {
  return (
    <TouchableOpacity style={qa.container} onPress={onPress} activeOpacity={0.75}>
      <View style={[qa.iconBox, { backgroundColor: `${color}18` }]}>
        <Text style={qa.emoji}>{emoji}</Text>
      </View>
      <Text style={qa.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const qa = StyleSheet.create({
  container: { alignItems: 'center', gap: 8, flex: 1 },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 26 },
  label: { fontSize: 12, color: '#d1d5db', fontWeight: '500', textAlign: 'center' },
});

// ─── Session row ──────────────────────────────────────────────────────────────
function SessionRow({ session }: { session: WorkoutSession }) {
  const date = format(parseISO(session.startedAt), 'EEE, MMM d');
  const dur = session.durationMinutes ?? '—';
  const exerciseCount = session.exercises.length;

  return (
    <View style={sr.row}>
      <View style={sr.left}>
        <Text style={sr.date}>{date}</Text>
        <Text style={sr.meta}>
          {exerciseCount} exercise{exerciseCount !== 1 ? 's' : ''} · {dur} min
        </Text>
      </View>
      {session.caloriesBurned ? (
        <View style={sr.calBadge}>
          <Text style={sr.calText}>{session.caloriesBurned} kcal</Text>
        </View>
      ) : null}
    </View>
  );
}

const sr = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  left: { flex: 1, gap: 3 },
  date: { fontSize: 14, fontWeight: '600', color: '#e5e7eb' },
  meta: { fontSize: 12, color: '#6b7280' },
  calBadge: {
    backgroundColor: 'rgba(34,197,94,0.12)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  calText: { fontSize: 12, color: '#22C55E', fontWeight: '600' },
});

// ─── Main component ───────────────────────────────────────────────────────────
export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const { data: todayAttendance = [], isLoading: loadingAttendance, refetch: refetchAtt } =
    useTodayAttendance();
  const { data: subscription, isLoading: loadingSub, refetch: refetchSub } = useSubscription();
  const { data: sessions = [], isLoading: loadingSessions, refetch: refetchSessions } =
    useRecentSessions(5);

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchAtt(), refetchSub(), refetchSessions()]);
    setRefreshing(false);
  }, [refetchAtt, refetchSub, refetchSessions]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const daysUntilExpiry = subscription?.endDate
    ? differenceInDays(parseISO(subscription.endDate), new Date())
    : null;

  const checkInsToday = todayAttendance.filter((a) => a.type === 'CHECK_IN').length;

  const isLoading = loadingAttendance || loadingSub || loadingSessions;

  return (
    <LinearGradient colors={['#0a0a0f', '#0d1117']} style={styles.bg}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3B82F6"
              colors={['#3B82F6']}
            />
          }
        >
          {/* ── Header ── */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>{greeting()},</Text>
              <Text style={styles.username}>
                {user?.firstName ?? 'Athlete'} 👋
              </Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} activeOpacity={0.8}>
              {user?.photoUrl ? (
                <Image source={{ uri: user.photoUrl }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarInitials}>
                    {(user?.firstName?.[0] ?? '') + (user?.lastName?.[0] ?? '')}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* ── Today's date ── */}
          <Text style={styles.todayDate}>{format(new Date(), 'EEEE, MMMM d')}</Text>

          {/* ── Stats row ── */}
          {isLoading ? (
            <ActivityIndicator color="#3B82F6" style={{ marginVertical: 16 }} />
          ) : (
            <StatsRow
              style={styles.statsRow}
              items={[
                {
                  label: 'Check-Ins Today',
                  value: checkInsToday,
                  color: checkInsToday > 0 ? '#22C55E' : '#e5e7eb',
                },
                {
                  label: 'Subscription',
                  value:
                    subscription?.status === 'ACTIVE'
                      ? 'Active'
                      : subscription?.status ?? 'None',
                  color:
                    subscription?.status === 'ACTIVE'
                      ? '#22C55E'
                      : subscription?.status === 'EXPIRED'
                      ? '#EF4444'
                      : '#F59E0B',
                },
                {
                  label: 'Days Left',
                  value: daysUntilExpiry !== null ? Math.max(0, daysUntilExpiry) : '—',
                  color: daysUntilExpiry !== null && daysUntilExpiry <= 7 ? '#F59E0B' : '#e5e7eb',
                },
              ]}
            />
          )}

          {/* ── Expiry warning ── */}
          {daysUntilExpiry !== null && daysUntilExpiry <= 7 && daysUntilExpiry >= 0 ? (
            <DangerCard style={styles.warningCard}>
              <Text style={styles.warningTitle}>
                ⚠️ Subscription expiring soon
              </Text>
              <Text style={styles.warningBody}>
                Your membership expires in{' '}
                <Text style={{ fontWeight: '700', color: '#fca5a5' }}>
                  {daysUntilExpiry} day{daysUntilExpiry !== 1 ? 's' : ''}
                </Text>
                . Renew now to avoid interruption.
              </Text>
            </DangerCard>
          ) : null}

          {/* ── Quick Actions ── */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsRow}>
            <QuickAction
              emoji="✅"
              label="Check-In"
              color="#22C55E"
              onPress={() => router.push('/(tabs)/attendance')}
            />
            <QuickAction
              emoji="💪"
              label="Log Workout"
              color="#3B82F6"
              onPress={() => router.push('/(tabs)/workout')}
            />
            <QuickAction
              emoji="📊"
              label="Add Progress"
              color="#8B5CF6"
              onPress={() => router.push('/(tabs)/progress')}
            />
          </View>

          {/* ── Recent Workouts ── */}
          <Text style={styles.sectionTitle}>Recent Workouts</Text>
          <GradientCard style={styles.sessionsCard} colors={['#111118', '#0d0d14']}>
            {sessions.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🏋️</Text>
                <Text style={styles.emptyTitle}>No workouts yet</Text>
                <Text style={styles.emptyBody}>Start your first session to see it here.</Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => router.push('/(tabs)/workout')}
                >
                  <Text style={styles.emptyBtnText}>Start Workout</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                {sessions.map((s) => (
                  <SessionRow key={s.id} session={s} />
                ))}
              </View>
            )}
          </GradientCard>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
  },
  headerLeft: { gap: 2 },
  greeting: { fontSize: 14, color: '#9ca3af' },
  username: { fontSize: 24, fontWeight: '700', color: '#ffffff', letterSpacing: -0.4 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1e3a5f',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { color: '#3B82F6', fontWeight: '700', fontSize: 16 },
  todayDate: { fontSize: 13, color: '#6b7280', marginTop: -4 },
  statsRow: { marginTop: 4 },
  warningCard: { marginTop: 4 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#f3f4f6',
    letterSpacing: -0.2,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: -4,
  },
  sessionsCard: { marginTop: -4 },
  emptyState: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  emptyEmoji: { fontSize: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#e5e7eb' },
  emptyBody: { fontSize: 13, color: '#6b7280', textAlign: 'center' },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: 'rgba(59,130,246,0.15)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.3)',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  emptyBtnText: { color: '#3B82F6', fontWeight: '600', fontSize: 14 },
  warningTitle: { fontSize: 14, fontWeight: '700', color: '#fca5a5', marginBottom: 4 },
  warningBody: { fontSize: 13, color: '#fca5a5', lineHeight: 18 },
});
