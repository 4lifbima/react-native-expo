import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FileItem } from '@/components/form/FileItem';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, LAYOUT, RADIUS, SPACING } from '@/constants/spacing';
import { SelectedAttachment } from '@/features/submissions/types/submission.types';
import {
  formatAllowedFormatsLabel,
  RejectedFileItem,
} from '@/lib/file-validation';
import { formatFileSize } from '@/utils/format';

export interface FilePickerProps {
  attachments: SelectedAttachment[];
  allowedMimeTypes: string[];
  maxFileSizeBytes: number;
  maxFiles: number;
  disabled?: boolean;
  error?: string;
  rejectedFiles?: RejectedFileItem[];
  onDismissRejected?: () => void;
  onPickFiles: () => void;
  onReplaceFile: (attachmentId: string) => void;
  onRemoveFile: (attachmentId: string) => void;
}

export function FilePicker({
  attachments,
  allowedMimeTypes,
  maxFileSizeBytes,
  maxFiles,
  disabled = false,
  error,
  rejectedFiles = [],
  onDismissRejected,
  onPickFiles,
  onReplaceFile,
  onRemoveFile,
}: FilePickerProps) {
  const isAtCapacity = attachments.length >= maxFiles;
  const pickerDisabled = disabled || isAtCapacity;
  const allowedFormatsText = formatAllowedFormatsLabel(allowedMimeTypes);
  const maxSizeText = formatFileSize(maxFileSizeBytes);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppText variant="label" color="text">
          Lampiran Berkas
        </AppText>
        <View style={styles.requiredTag}>
          <View style={styles.requiredDot} />
          <AppText variant="caption" color="textSecondary">
            Wajib ({attachments.length}/{maxFiles})
          </AppText>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isAtCapacity
            ? `Batas maksimum ${maxFiles} berkas telah tercapai`
            : `Pilih berkas. Format yang diizinkan ${allowedFormatsText}, maksimal ${maxSizeText} per berkas`
        }
        accessibilityState={{ disabled: pickerDisabled }}
        disabled={pickerDisabled}
        onPress={onPickFiles}
        style={({ pressed }) => [
          styles.dropzone,
          Boolean(error) && attachments.length === 0 && styles.dropzoneError,
          pressed && !pickerDisabled && styles.dropzonePressed,
          pickerDisabled && styles.dropzoneDisabled,
        ]}
      >
        <View
          style={[
            styles.uploadIconWrap,
            pickerDisabled && styles.uploadIconWrapDisabled,
          ]}
        >
          <AppIcon
            name="upload"
            size={22}
            color={pickerDisabled ? COLORS.disabledText : COLORS.primary}
          />
        </View>

        <AppText
          variant="h3"
          color={pickerDisabled ? 'textSecondary' : 'text'}
          style={styles.dropzoneTitle}
        >
          {isAtCapacity
            ? `Batas maksimum (${maxFiles} berkas) tercapai`
            : attachments.length > 0
              ? 'Tambah berkas lainnya'
              : 'Pilih berkas'}
        </AppText>

        <AppText variant="bodySmall" color="textSecondary" style={styles.dropzoneHint}>
          Format: {allowedFormatsText}
        </AppText>
        <AppText variant="caption" color="textTertiary" style={styles.dropzoneHint}>
          Maks. {maxSizeText} per berkas • Maks. {maxFiles} berkas
        </AppText>
      </Pressable>

      {error ? (
        <View style={styles.inlineError} accessibilityRole="alert">
          <AppIcon name="error" size={16} color={COLORS.error} />
          <AppText variant="bodySmall" color="error" style={styles.inlineErrorText}>
            {error}
          </AppText>
        </View>
      ) : null}

      {rejectedFiles.length > 0 ? (
        <View style={styles.rejectedBox} accessibilityRole="alert">
          <View style={styles.rejectedHeader}>
            <View style={styles.rejectedTitleGroup}>
              <AppIcon name="warning" size={16} color={COLORS.error} />
              <AppText variant="label" color="error">
                Beberapa berkas tidak dapat ditambahkan
              </AppText>
            </View>
            {onDismissRejected ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tutup pesan berkas ditolak"
                onPress={onDismissRejected}
                style={styles.dismissButton}
              >
                <AppIcon name="close" size={16} color={COLORS.error} />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.rejectedList}>
            {rejectedFiles.map((item, index) => (
              <View key={`${item.originalName}-${index}`} style={styles.rejectedItem}>
                <AppText variant="label" color="text" numberOfLines={1}>
                  {item.originalName}
                </AppText>
                <AppText variant="bodySmall" color="error">
                  {item.reason}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {attachments.length > 0 ? (
        <View style={styles.fileList}>
          {attachments.map((file) => (
            <FileItem
              key={file.id}
              originalName={file.originalName}
              mimeType={file.mimeType}
              sizeBytes={file.sizeBytes}
              disabled={disabled}
              onReplace={() => onReplaceFile(file.id)}
              onRemove={() => onRemoveFile(file.id)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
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
  dropzone: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.focus,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.card,
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xxs,
  },
  dropzonePressed: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  dropzoneError: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorSoft,
  },
  dropzoneDisabled: {
    backgroundColor: COLORS.surfaceSubtle,
    borderColor: COLORS.border,
  },
  uploadIconWrap: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.input,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  uploadIconWrapDisabled: {
    backgroundColor: COLORS.disabledSurface,
  },
  dropzoneTitle: {
    textAlign: 'center',
  },
  dropzoneHint: {
    textAlign: 'center',
  },
  inlineError: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  inlineErrorText: {
    flex: 1,
  },
  rejectedBox: {
    backgroundColor: COLORS.errorSoft,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.error,
    borderRadius: RADIUS.input,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  rejectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  rejectedTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  dismissButton: {
    width: LAYOUT.minTouchTarget,
    height: LAYOUT.minTouchTarget,
    marginRight: -SPACING.sm,
    marginVertical: -SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectedList: {
    gap: SPACING.xs,
  },
  rejectedItem: {
    gap: 2,
  },
  fileList: {
    gap: SPACING.xs,
  },
});

