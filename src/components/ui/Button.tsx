import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS, ColorToken } from '@/constants/colors';
import { IconName } from '@/constants/icons';
import { BORDER_WIDTH, LAYOUT, RADIUS, SPACING } from '@/constants/spacing';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  loadingLabel?: string;
  fullWidth?: boolean;
  leftIcon?: IconName;
  rightIcon?: IconName;
  style?: StyleProp<ViewStyle>;
}

function getTextColor(variant: ButtonVariant, isDisabled: boolean): ColorToken {
  if (isDisabled) {
    return 'disabledText';
  }
  switch (variant) {
    case 'primary':
      return 'textOnPrimary';
    case 'secondary':
      return 'text';
    case 'tertiary':
      return 'primary';
    case 'destructive':
      return 'error';
  }
}

export function Button({
  label,
  variant = 'primary',
  loading = false,
  loadingLabel,
  disabled = false,
  fullWidth = true,
  leftIcon,
  rightIcon,
  accessibilityLabel,
  onPress,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const textColor = getTextColor(variant, isDisabled);
  const resolvedLabel = loading && loadingLabel ? loadingLabel : label;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? resolvedLabel}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={isDisabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'tertiary' && styles.tertiary,
        variant === 'destructive' && styles.destructive,
        pressed && !isDisabled && variant === 'primary' && styles.primaryPressed,
        pressed && !isDisabled && variant === 'secondary' && styles.secondaryPressed,
        pressed && !isDisabled && variant === 'tertiary' && styles.tertiaryPressed,
        pressed && !isDisabled && variant === 'destructive' && styles.destructivePressed,
        isDisabled && variant !== 'tertiary' && styles.disabledBox,
        style,
      ]}
      {...rest}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator
            size="small"
            color={variant === 'primary' && !disabled ? COLORS.textOnPrimary : COLORS[textColor]}
          />
        ) : leftIcon ? (
          <AppIcon name={leftIcon} size={18} color={COLORS[textColor]} />
        ) : null}

        <AppText variant="button" color={textColor} style={styles.label}>
          {resolvedLabel}
        </AppText>

        {!loading && rightIcon ? (
          <AppIcon name={rightIcon} size={18} color={COLORS[textColor]} />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: LAYOUT.buttonMinHeight,
    minWidth: LAYOUT.minTouchTarget,
    borderRadius: RADIUS.button,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  label: {
    textAlign: 'center',
  },
  primary: {
    backgroundColor: COLORS.primary,
  },
  primaryPressed: {
    backgroundColor: COLORS.primaryPressed,
  },
  secondary: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
  },
  secondaryPressed: {
    backgroundColor: COLORS.surfaceSubtle,
    borderColor: COLORS.borderStrong,
  },
  tertiary: {
    backgroundColor: 'transparent',
    paddingHorizontal: SPACING.sm,
  },
  tertiaryPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  destructive: {
    backgroundColor: COLORS.errorSoft,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.error,
  },
  destructivePressed: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  disabledBox: {
    backgroundColor: COLORS.disabledSurface,
    borderColor: COLORS.border,
    borderWidth: BORDER_WIDTH.default,
  },
});

