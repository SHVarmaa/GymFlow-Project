import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { User, SubscriptionStatus } from '@gymflow/shared';

interface MemberRowProps extends TouchableOpacityProps {
  member: User & { subscriptionStatus?: SubscriptionStatus; expiryDate?: string };
  onPress?: () => void;
  showStatus?: boolean;
}

const STATUS_COLORS: Record<SubscriptionStatus, string> = {
  ACTIVE: '#22C55E',
  INACTIVE: '#6b7280',
  EXPIRED: '#EF4444',
  PAUSED: '#F59E0B',
  CANCELLED: '#EF4444',
};

const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  EXPIRED: 'Expired',
  PAUSED: 'Paused',
  CANCELLED: 'Cancelled',
};

function Avatar({ user, size = 44 }: { user: Pick<User, 'firstName' | 'lastName' | 'photoUrl'>; size?: number }) {
  const initials = `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase();
  const bg = stringToColor(`${user.firstName}${user.lastName}`);

  if (user.photoUrl) {
    return (
      <Image
        source={{ uri: user.photoUrl }}
        style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
      />
    );
  }

  return (
    <View
      style={[
        styles.avatar,
        styles.initialsAvatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initials}</Text>
    </View>
  );
}

function stringToColor(str: string): string {
  const PALETTE = ['#1d4ed8', '#0369a1', '#047857', '#7c3aed', '#b45309', '#be185d'];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

export function MemberRow({ member, onPress, showStatus = true, ...rest }: MemberRowProps) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.75} {...rest}>
      <Avatar user={member} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {member.firstName} {member.lastName}
        </Text>
        {member.email ? (
          <Text style={styles.email} numberOfLines={1}>
            {member.email}
          </Text>
        ) : null}
      </View>
      {showStatus && member.subscriptionStatus ? (
        <View
          style={[
            styles.badge,
            { backgroundColor: `${STATUS_COLORS[member.subscriptionStatus]}22` },
          ]}
        >
          <View
            style={[
              styles.dot,
              { backgroundColor: STATUS_COLORS[member.subscriptionStatus] },
            ]}
          />
          <Text
            style={[styles.badgeText, { color: STATUS_COLORS[member.subscriptionStatus] }]}
          >
            {STATUS_LABELS[member.subscriptionStatus]}
          </Text>
        </View>
      ) : null}
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#111118',
    gap: 12,
  },
  avatar: {
    flexShrink: 0,
  },
  initialsAvatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#ffffff',
    fontWeight: '700',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
  email: {
    fontSize: 12,
    color: '#9ca3af',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 100,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  chevron: {
    color: '#4b5563',
    fontSize: 20,
    marginLeft: 4,
  },
});
