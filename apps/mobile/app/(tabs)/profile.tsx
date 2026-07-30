import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'react-native-linear-gradient';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO, differenceInDays } from 'date-fns';
import { useAuth } from '../../src/hooks/useAuth';
import { useAuthStore } from '../../src/stores/authStore';
import { GradientCard, AccentCard, DangerCard } from '../../src/components/ui/GradientCard';
import api from '../../src/lib/api';
import { ApiResponse, MemberSubscription } from '@gymflow/shared';

function useActiveSubscription() {
  return useQuery({
    queryKey: ['subscription', 'active'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<MemberSubscription>>('/subscriptions/active');
      return data.data ?? null;
    },
  });
}

// ─── Subscription status card ─────────────────────────────────────────────────
function SubscriptionCard({ sub }: { sub: MemberSubscription | null | undefined }) {
  if (!sub) {
    return (
      <DangerCard>
        <Text style={subcard.title}>No Active Subscription</Text>
        <Text style={subcard.body}>Contact your gym to renew your membership.</Text>
      </DangerCard>
    );
  }

  const daysLeft = differenceInDays(parseISO(sub.endDate), new Date());
  const isExpiringSoon = daysLeft <= 7 && daysLeft >= 0;
  const isExpired = daysLeft < 0;

  const CardComponent = isExpired ? DangerCard : isExpiringSoon ? GradientCard : AccentCard;
  const gradientColors: string[] | undefined = isExpiringSoon
    ? ['#451a03', '#1a1a2e']
    : undefined;

  return (
    <CardComponent colors={gradientColors}>
      <View style={subcard.row}>
        <View style={subcard.left}>
          <Text style={subcard.planName}>{sub.plan?.name ?? 'Membership'}</Text>
          <Text style={subcard.dates}>
            {format(parseISO(sub.startDate), 'MMM d')} – {format(parseISO(sub.endDate), 'MMM d, yyyy')}
          </Text>
        </View>
        <View
          style={[
            subcard.badge,
            {
              backgroundColor:
                isExpired
                  ? 'rgba(239,68,68,0.2)'
                  : isExpiringSoon
                  ? 'rgba(245,158,11,0.2)'
                  : 'rgba(34,197,94,0.2)',
            },
          ]}
        >
          <Text
            style={[
              subcard.badgeText,
              {
                color: isExpired ? '#ef4444' : isExpiringSoon ? '#f59e0b' : '#22C55E',
              },
            ]}
          >
            {isExpired ? 'Expired' : isExpiringSoon ? `${daysLeft}d left` : 'Active'}
          </Text>
        </View>
      </View>
      {!isExpired && (
        <View style={subcard.progressTrack}>
          <View
            style={[
              subcard.progressFill,
              {
                width: `${Math.min(100, Math.max(0, 100 - (daysLeft / (sub.plan?.durationDays ?? 30)) * 100))}%`,
                backgroundColor: isExpiringSoon ? '#f59e0b' : '#22C55E',
              },
            ]}
          />
        </View>
      )}
    </CardComponent>
  );
}

const subcard = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  left: { flex: 1, gap: 3 },
  planName: { fontSize: 17, fontWeight: '700', color: '#ffffff' },
  dates: { fontSize: 12, color: '#9ca3af' },
  badge: {
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: { fontSize: 12, fontWeight: '700' },
  title: { fontSize: 16, fontWeight: '700', color: '#fca5a5', marginBottom: 6 },
  body: { fontSize: 13, color: '#fca5a5', lineHeight: 18 },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
});

// ─── Settings list item ───────────────────────────────────────────────────────
function SettingsItem({
  icon,
  label,
  value,
  onPress,
  destructive = false,
  rightElement,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  rightElement?: React.ReactNode;
}) {
  return (
    <TouchableOpacity
      style={si.row}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress && !rightElement}
    >
      <View style={si.left}>
        <Text style={si.icon}>{icon}</Text>
        <Text style={[si.label, destructive && si.destructiveLabel]}>{label}</Text>
      </View>
      {rightElement ?? (
        <View style={si.right}>
          {value ? <Text style={si.value}>{value}</Text> : null}
          {onPress ? <Text style={si.chevron}>›</Text> : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const si = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#111118',
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  icon: { fontSize: 20, width: 26 },
  label: { fontSize: 15, color: '#e5e7eb', fontWeight: '500' },
  destructiveLabel: { color: '#f87171' },
  right: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  value: { fontSize: 13, color: '#6b7280' },
  chevron: { color: '#4b5563', fontSize: 20 },
});

// ─── Settings section ─────────────────────────────────────────────────────────
function SettingsSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.settingsCard}>{children}</View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { data: subscription, isLoading: loadingSub } = useActiveSubscription();

  function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: logout,
      },
    ]);
  }

  const fullName = user ? `${user.firstName} ${user.lastName}` : '...';
  const roleLabel: Record<string, string> = {
    MEMBER: 'Member',
    TRAINER: 'Trainer',
    BRANCH_OWNER: 'Branch Owner',
    ORG_ADMIN: 'Admin',
    SUPER_ADMIN: 'Super Admin',
  };

  return (
    <LinearGradient colors={['#0a0a0f', '#0d1117']} style={styles.bg}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header / Avatar ── */}
          <View style={styles.profileHeader}>
            {user?.photoUrl ? (
              <Image source={{ uri: user.photoUrl }} style={styles.avatar} />
            ) : (
              <LinearGradient colors={['#1e3a5f', '#1a1a2e']} style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitials}>
                  {(user?.firstName?.[0] ?? '') + (user?.lastName?.[0] ?? '')}
                </Text>
              </LinearGradient>
            )}
            <Text style={styles.name}>{fullName}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{roleLabel[user?.role ?? ''] ?? user?.role}</Text>
            </View>
          </View>

          {/* ── Subscription ── */}
          <Text style={styles.sectionTitle}>Subscription</Text>
          {loadingSub ? (
            <ActivityIndicator color="#3B82F6" style={{ paddingVertical: 20 }} />
          ) : (
            <SubscriptionCard sub={subscription} />
          )}

          {/* ── Account Settings ── */}
          <SettingsSection title="Account">
            <SettingsItem icon="✏️" label="Edit Profile" onPress={() => {}} />
            <View style={styles.sep} />
            <SettingsItem
              icon="🔐"
              label="Change Password"
              onPress={() => router.push('/(auth)/forgot-password')}
            />
            <View style={styles.sep} />
            <SettingsItem
              icon="📱"
              label="Phone Number"
              value={user?.phone ?? 'Not set'}
              onPress={() => {}}
            />
          </SettingsSection>

          {/* ── Preferences ── */}
          <SettingsSection title="Preferences">
            <SettingsItem
              icon="🔔"
              label="Push Notifications"
              rightElement={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: '#374151', true: '#3B82F6' }}
                  thumbColor="#ffffff"
                />
              }
            />
          </SettingsSection>

          {/* ── Support ── */}
          <SettingsSection title="Support">
            <SettingsItem icon="❓" label="Help & FAQ" onPress={() => {}} />
            <View style={styles.sep} />
            <SettingsItem icon="📧" label="Contact Support" onPress={() => {}} />
            <View style={styles.sep} />
            <SettingsItem icon="📋" label="Privacy Policy" onPress={() => {}} />
          </SettingsSection>

          {/* ── Danger zone ── */}
          <SettingsSection title="">
            <SettingsItem
              icon="🚪"
              label="Sign Out"
              onPress={handleLogout}
              destructive
            />
          </SettingsSection>

          <Text style={styles.version}>GymFlow v1.0.0</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 20,
    gap: 16,
  },
  profileHeader: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: '#3B82F6',
  },
  avatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#3B82F6',
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: '800',
    color: '#93c5fd',
  },
  name: { fontSize: 24, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
  email: { fontSize: 14, color: '#9ca3af' },
  roleBadge: {
    backgroundColor: 'rgba(59,130,246,0.15)',
    borderRadius: 100,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.3)',
  },
  roleText: { fontSize: 12, fontWeight: '700', color: '#3B82F6', letterSpacing: 0.5 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 4,
    marginBottom: -4,
  },
  settingsCard: {
    backgroundColor: '#111118',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
  sep: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginLeft: 56,
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: '#374151',
    paddingTop: 8,
  },
});
