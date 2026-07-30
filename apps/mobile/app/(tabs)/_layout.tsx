import React from 'react';
import { Tabs } from 'expo-router';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

// ─── Tab Icons (text-based for zero-dependency icons) ─────────────────────────
function TabIcon({
  label,
  focused,
}: {
  label: 'home' | 'scan' | 'dumbbell' | 'trending' | 'user';
  focused: boolean;
}) {
  const icons: Record<typeof label, string> = {
    home: '⊞',
    scan: '⊡',
    dumbbell: '◉',
    trending: '↗',
    user: '○',
  };
  return (
    <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.45, color: focused ? '#3B82F6' : '#9ca3af' }}>
      {icons[label]}
    </Text>
  );
}

// ─── Custom Tab Bar ───────────────────────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[bar.container, { paddingBottom: insets.bottom > 0 ? insets.bottom : 8 }]}>
      <View style={bar.inner}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              activeOpacity={0.7}
              style={bar.tab}
            >
              {isFocused ? (
                <LinearGradient
                  colors={['rgba(59,130,246,0.2)', 'rgba(59,130,246,0.05)']}
                  style={bar.activeIndicator}
                />
              ) : null}
              {options.tabBarIcon?.({
                focused: isFocused,
                color: isFocused ? '#3B82F6' : '#9ca3af',
                size: 24,
              })}
              <Text style={[bar.label, isFocused ? bar.labelActive : bar.labelInactive]}>
                {typeof options.tabBarLabel === 'string'
                  ? options.tabBarLabel
                  : route.name === 'index'
                  ? 'Home'
                  : route.name.charAt(0).toUpperCase() + route.name.slice(1)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const bar = StyleSheet.create({
  container: {
    backgroundColor: '#0e0e16',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: 8,
  },
  inner: {
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  activeIndicator: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 14,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  labelActive: { color: '#3B82F6' },
  labelInactive: { color: '#6b7280' },
});

// ─── Layout ───────────────────────────────────────────────────────────────────
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: '#6b7280',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon label="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          tabBarLabel: 'Attendance',
          tabBarIcon: ({ focused }) => <TabIcon label="scan" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="workout"
        options={{
          tabBarLabel: 'Workout',
          tabBarIcon: ({ focused }) => <TabIcon label="dumbbell" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          tabBarLabel: 'Progress',
          tabBarIcon: ({ focused }) => <TabIcon label="trending" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon label="user" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
