import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, LAYOUT, RADIUS, SPACING } from '@/constants/spacing';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  error?: string;
  disabled?: boolean;
}

export function Checkbox({
  checked,
  onChange,
  label,
  error,
  disabled = false,
}: CheckboxProps) {
  const hasError = Boolean(error && error.trim().length > 0);

  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        accessibilityState={{ checked, disabled }}
        disabled={disabled}
        onPress={() => onChange(!checked)}
        style={({ pressed }) => [
          styles.row,
          pressed && !disabled && styles.rowPressed,
        ]}
      >
        <View
          style={[
            styles.box,
            checked && styles.boxChecked,
            hasError && !checked && styles.boxError,
            disabled && styles.boxDisabled,
          ]}
        >
          {checked ? (
            <AppIcon name="check" size={14} color={COLORS.textOnPrimary} strokeWidth={2.5} />
          ) : null}
        </View>
        <AppText
          variant="bodySmall"
          color={disabled ? 'textTertiary' : 'text'}
          style={styles.label}
        >
          {label}
        </AppText>
      </Pressable>

      {hasError ? (
        <View style={styles.errorRow} accessibilityRole="alert">
          <AppIcon name="error" size={15} color={COLORS.error} />
          <AppText variant="bodySmall" color="error" style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    minHeight: LAYOUT.minTouchTarget,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.xs,
    borderRadius: RADIUS.input,
  },
  rowPressed: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  box: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: 6,
    borderWidth: BORDER_WIDTH.focus,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  boxError: {
    borderColor: COLORS.error,
  },
  boxDisabled: {
    backgroundColor: COLORS.disabledSurface,
    borderColor: COLORS.border,
  },
  label: {
    flex: 1,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    paddingHorizontal: SPACING.xs,
  },
  errorText: {
    flex: 1,
  },
});

