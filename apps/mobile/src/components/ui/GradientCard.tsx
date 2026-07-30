import React from 'react';
import {
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';

interface GradientCardProps extends TouchableOpacityProps {
  children: React.ReactNode;
  colors?: string[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  disabled?: boolean;
}

export function GradientCard({
  children,
  colors = ['#1a1a2e', '#111118'],
  start = { x: 0, y: 0 },
  end = { x: 1, y: 1 },
  style,
  contentStyle,
  onPress,
  disabled,
  ...rest
}: GradientCardProps) {
  const content = (
    <LinearGradient
      colors={colors}
      start={start}
      end={end}
      style={[styles.gradient, style]}
    >
      <View style={[styles.content, contentStyle]}>{children}</View>
    </LinearGradient>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.8} {...rest}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

// ─── Preset variants ──────────────────────────────────────────────────────────

export function AccentCard({
  children,
  style,
  onPress,
}: Pick<GradientCardProps, 'children' | 'style' | 'onPress'>) {
  return (
    <GradientCard
      colors={['#1e3a5f', '#1a1a2e']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={style}
      onPress={onPress}
    >
      {children}
    </GradientCard>
  );
}

export function SuccessCard({
  children,
  style,
  onPress,
}: Pick<GradientCardProps, 'children' | 'style' | 'onPress'>) {
  return (
    <GradientCard
      colors={['#14532d', '#1a1a2e']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={style}
      onPress={onPress}
    >
      {children}
    </GradientCard>
  );
}

export function DangerCard({
  children,
  style,
  onPress,
}: Pick<GradientCardProps, 'children' | 'style' | 'onPress'>) {
  return (
    <GradientCard
      colors={['#450a0a', '#1a1a2e']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={style}
      onPress={onPress}
    >
      {children}
    </GradientCard>
  );
}

const styles = StyleSheet.create({
  gradient: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  content: {
    padding: 16,
  },
});
