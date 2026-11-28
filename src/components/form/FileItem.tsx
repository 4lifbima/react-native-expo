import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, LAYOUT, RADIUS, SPACING } from '@/constants/spacing';
import { getFileIconName } from '@/lib/file-validation';
import { formatFileSize } from '@/utils/format';

export interface FileItemProps {
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  status?: 'valid' | 'invalid';
  statusMessage?: string;
  onReplace?: () => void;
  onRemove?: () => void;
  disabled?: boolean;
}

export function FileItem({
  originalName,
  mimeType,
  sizeBytes,
  status = 'valid',
  statusMessage,
  onReplace,
  onRemove,
  disabled = false,
}: FileItemProps) {
  const [expanded, setExpanded] = useState(false);
  const iconName = getFileIconName(mimeType, originalName);
  const isInvalid = status === 'invalid';
  const hasLongName = originalName.length > 36;

  return (
    <View
      style={[styles.container, isInvalid && styles.containerError]}
      accessibilityLabel={`Berkas ${originalName}, ukuran ${formatFileSize(sizeBytes)}`}
    >
      <View style={[styles.iconBox, isInvalid && styles.iconBoxError]}>
        <AppIcon
          name={iconName}
          size={20}
          color={isInvalid ? COLORS.error : COLORS.primary}
        />
      </View>

      <View style={styles.details}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Nama berkas ${originalName}`}
          accessibilityHint={
            hasLongName ? 'Ketuk untuk menampilkan atau meringkas nama berkas lengkap' : undefined
          }
          onPress={hasLongName ? () => setExpanded((prev) => !prev) : undefined}
          disabled={!hasLongName}
        >
          <AppText
            variant="label"
            color="text"
            numberOfLines={expanded ? undefined : 2}
          >
            {originalName}
          </AppText>
        </Pressable>

        <View style={styles.metaRow}>
          <AppText variant="caption" color="textSecondary">
            {formatFileSize(sizeBytes)}
          </AppText>

          <View style={styles.statusInline}>
            <AppIcon
              name={isInvalid ? 'error' : 'success'}
              size={13}
              color={isInvalid ? COLORS.error : COLORS.success}
            />
            <AppText
              variant="caption"
              color={isInvalid ? 'error' : 'success'}
            >
              {statusMessage ?? (isInvalid ? 'Tidak valid' : 'Siap diunggah')}
            </AppText>
          </View>
        </View>

        {hasLongName ? (
          <AppText variant="caption" color="textTertiary" style={styles.expandHint}>
            {expanded ? 'Ketuk nama untuk meringkas' : 'Ketuk nama untuk melihat lengkap'}
          </AppText>
        ) : null}
      </View>

      {(onReplace || onRemove) ? (
        <View style={styles.actions}>
          {onReplace ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Ganti berkas ${originalName}`}
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={onReplace}
              style={({ pressed }) => [
                styles.iconAction,
                pressed && !disabled && styles.iconActionPressed,
              ]}
            >
              <AppIcon
                name="refresh"
                size={18}
                color={disabled ? COLORS.disabledText : COLORS.textSecondary}
              />
            </Pressable>
          ) : null}

          {onRemove ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Hapus berkas ${originalName}`}
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={onRemove}
              style={({ pressed }) => [
                styles.iconAction,
                pressed && !disabled && styles.removeActionPressed,
              ]}
            >
              <AppIcon
                name="remove"
                size={18}
                color={disabled ? COLORS.disabledText : COLORS.error}
              />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    borderRadius: RADIUS.input,
    paddingVertical: SPACING.sm,
    paddingLeft: SPACING.sm,
    paddingRight: SPACING.xs,
  },
  containerError: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorSoft,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxError: {
    backgroundColor: COLORS.surface,
  },
  details: {
    flex: 1,
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  statusInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  expandHint: {
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconAction: {
    width: LAYOUT.minTouchTarget,
    height: LAYOUT.minTouchTarget,
    borderRadius: RADIUS.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionPressed: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  removeActionPressed: {
    backgroundColor: COLORS.errorSoft,
  },
});

