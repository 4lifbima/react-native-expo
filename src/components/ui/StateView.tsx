import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { COLORS } from '@/constants/colors';
import { IconName } from '@/constants/icons';
import { BORDER_WIDTH, RADIUS, SPACING } from '@/constants/spacing';

export type StateViewTone = 'neutral' | 'error' | 'warning';

export interface StateViewProps {
  icon: IconName;
  title: string;
  description: string;
  tone?: StateViewTone;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

const TONE_MAP = {
  neutral: {
    bg: COLORS.surfaceSubtle,
    icon: COLORS.textSecondary,
    border: COLORS.border,
  },
  error: {
    bg: COLORS.errorSoft,
    icon: COLORS.error,
    border: COLORS.errorSoft,
  },
  warning: {
    bg: COLORS.warningSoft,
    icon: COLORS.warning,
    border: COLORS.warningSoft,
  },
} as const;

export function StateView({
  icon,
  title,
  description,
  tone = 'neutral',
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: StateViewProps) {
  const palette = TONE_MAP[tone];

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: palette.bg, borderColor: palette.border },
        ]}
      >
        <AppIcon name={icon} size={26} color={palette.icon} />
      </View>

      <AppText variant="h3" style={styles.title}>
        {title}
      </AppText>

      <AppText variant="bodySmall" color="textSecondary" style={styles.description}>
        {description}
      </AppText>

      {(actionLabel && onAction) || (secondaryActionLabel && onSecondaryAction) ? (
        <View style={styles.actions}>
          {actionLabel && onAction ? (
            <Button label={actionLabel} onPress={onAction} variant="primary" />
          ) : null}
          {secondaryActionLabel && onSecondaryAction ? (
            <Button
              label={secondaryActionLabel}
              onPress={onSecondaryAction}
              variant="secondary"
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.huge,
    paddingHorizontal: SPACING.xl,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.card,
    borderWidth: BORDER_WIDTH.default,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  description: {
    textAlign: 'center',
    maxWidth: 340,
  },
  actions: {
    marginTop: SPACING.xl,
    width: '100%',
    maxWidth: 280,
    gap: SPACING.sm,
  },
});

