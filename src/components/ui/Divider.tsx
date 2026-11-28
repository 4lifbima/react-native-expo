import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, SPACING } from '@/constants/spacing';

export interface DividerProps {
  spacing?: 'none' | 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

const SPACING_MAP = {
  none: 0,
  sm: SPACING.sm,
  md: SPACING.lg,
  lg: SPACING.xl,
} as const;

export function Divider({ spacing = 'none', style }: DividerProps) {
  return (
    <View
      style={[
        styles.line,
        { marginVertical: SPACING_MAP[spacing] },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    height: BORDER_WIDTH.default,
    backgroundColor: COLORS.border,
    width: '100%',
  },
});

