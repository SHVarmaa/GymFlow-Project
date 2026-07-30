import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';

export interface StatItem {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
  icon?: React.ReactNode;
}

interface StatsRowProps {
  items: StatItem[];
  style?: StyleProp<ViewStyle>;
}

export function StatsRow({ items, style }: StatsRowProps) {
  return (
    <View style={[styles.row, style]}>
      {items.map((item, index) => (
        <React.Fragment key={item.label}>
          <View style={styles.statItem}>
            {item.icon && <View style={styles.iconContainer}>{item.icon}</View>}
            <Text style={[styles.value, item.color ? { color: item.color } : null]}>
              {item.value}
              {item.unit && <Text style={styles.unit}>{item.unit}</Text>}
            </Text>
            <Text style={styles.label}>{item.label}</Text>
          </View>
          {index < items.length - 1 && <View style={styles.divider} />}
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111118',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  iconContainer: {
    marginBottom: 4,
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.5,
  },
  unit: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
  },
  label: {
    fontSize: 11,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '500',
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
});
