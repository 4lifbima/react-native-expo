import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS, ColorToken } from '@/constants/colors';
import { IconName } from '@/constants/icons';
import { RADIUS, SPACING } from '@/constants/spacing';

export type BadgeTone = 'primary' | 'success' | 'error' | 'warning' | 'neutral';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
}

const TONE_STYLES: Record<
  BadgeTone,
  { bg: string; text: ColorToken; iconColor: string }
> = {
  primary: {
    bg: COLORS.primarySoft,
    text: 'text',
    iconColor: COLORS.primary,
  },
  success: {
    bg: COLORS.successSoft,
    text: 'success',
    iconColor: COLORS.success,
  },
  error: {
    bg: COLORS.errorSoft,
    text: 'error',
    iconColor: COLORS.error,
  },
  warning: {
    bg: COLORS.warningSoft,
    text: 'warning',
    iconColor: COLORS.warning,
  },
  neutral: {
    bg: COLORS.surfaceSubtle,
    text: 'textSecondary',
    iconColor: COLORS.textSecondary,
  },
};

export function Badge({ label, tone = 'neutral', icon }: BadgeProps) {
  const palette = TONE_STYLES[tone];

  return (
    <View
      style={[styles.container, { backgroundColor: palette.bg }]}
      accessibilityRole="text"
      accessibilityLabel={`Status ${label}`}
    >
      {icon ? (
        <AppIcon name={icon} size={13} color={palette.iconColor} strokeWidth={2} />
      ) : (
        <View style={[styles.dot, { backgroundColor: palette.iconColor }]} />
      )}
      <AppText variant="caption" color={palette.text} style={styles.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs + 1,
    borderRadius: RADIUS.pill,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: RADIUS.pill,
  },
  text: {
    fontWeight: '600',
  },
});

