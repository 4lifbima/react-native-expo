import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS } from '@/constants/colors';
import { IconName } from '@/constants/icons';
import { BORDER_WIDTH, LAYOUT, RADIUS, SPACING } from '@/constants/spacing';
import { TYPOGRAPHY } from '@/constants/typography';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  required?: boolean;
  optional?: boolean;
  helperText?: string;
  error?: string;
  leftIcon?: IconName;
  showCharCount?: boolean;
  maxCharCount?: number;
}

export function Input({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  leftIcon,
  multiline = false,
  editable = true,
  value,
  showCharCount = false,
  maxCharCount,
  onFocus,
  onBlur,
  accessibilityLabel,
  ...rest
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const hasError = Boolean(error && error.trim().length > 0);
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <AppText variant="label" color="text" style={styles.labelText}>
          {label}
        </AppText>
        {required ? (
          <View style={styles.requiredTag}>
            <View style={styles.requiredDot} />
            <AppText variant="caption" color="textSecondary">
              Wajib
            </AppText>
          </View>
        ) : optional ? (
          <AppText variant="caption" color="textTertiary">
            Opsional
          </AppText>
        ) : null}
      </View>

      <View
        style={[
          styles.inputBox,
          multiline && styles.inputBoxMultiline,
          isFocused && styles.inputBoxFocused,
          hasError && styles.inputBoxError,
          !editable && styles.inputBoxDisabled,
        ]}
      >
        {leftIcon && !multiline ? (
          <View style={styles.leftIcon}>
            <AppIcon
              name={leftIcon}
              size={18}
              color={
                hasError
                  ? COLORS.error
                  : isFocused
                    ? COLORS.primary
                    : COLORS.textTertiary
              }
            />
          </View>
        ) : null}

        <TextInput
          value={value}
          editable={editable}
          multiline={multiline}
          placeholderTextColor={COLORS.textTertiary}
          accessibilityLabel={
            accessibilityLabel ??
            `${label}${required ? ', wajib diisi' : optional ? ', opsional' : ''}`
          }
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.textInput,
            multiline && styles.textInputMultiline,
            !editable && styles.textInputDisabled,
          ]}
          {...rest}
        />
      </View>

      <View style={styles.footerRow}>
        <View style={styles.feedbackWrap}>
          {hasError ? (
            <View style={styles.errorRow} accessibilityRole="alert">
              <AppIcon name="error" size={15} color={COLORS.error} />
              <AppText variant="bodySmall" color="error" style={styles.errorText}>
                {error}
              </AppText>
            </View>
          ) : helperText ? (
            <AppText variant="bodySmall" color="textSecondary">
              {helperText}
            </AppText>
          ) : null}
        </View>

        {showCharCount && typeof maxCharCount === 'number' ? (
          <AppText
            variant="caption"
            color={currentLength > maxCharCount ? 'error' : 'textTertiary'}
            style={styles.charCount}
          >
            {currentLength}/{maxCharCount}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  labelText: {
    flex: 1,
  },
  requiredTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  requiredDot: {
    width: 6,
    height: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: LAYOUT.inputMinHeight,
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACING.md,
  },
  inputBoxMultiline: {
    minHeight: LAYOUT.textAreaMinHeight,
    alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
  },
  inputBoxFocused: {
    borderColor: COLORS.primary,
    borderWidth: BORDER_WIDTH.focus,
  },
  inputBoxError: {
    borderColor: COLORS.error,
    borderWidth: BORDER_WIDTH.focus,
  },
  inputBoxDisabled: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  leftIcon: {
    marginRight: SPACING.sm,
  },
  textInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    paddingVertical: SPACING.sm,
  },
  textInputMultiline: {
    minHeight: LAYOUT.textAreaMinHeight - SPACING.xl,
    textAlignVertical: 'top',
    paddingVertical: 0,
  },
  textInputDisabled: {
    color: COLORS.textSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  feedbackWrap: {
    flex: 1,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  errorText: {
    flex: 1,
  },
  charCount: {
    marginTop: 2,
  },
});

