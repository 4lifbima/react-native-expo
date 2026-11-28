import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, RADIUS, SPACING } from '@/constants/spacing';
import { AppApiError } from '@/types/api.types';

const FIELD_LABEL_MAP: Record<string, string> = {
  participant_name: 'Nama Lengkap',
  participant_identifier: 'Nomor Peserta',
  email: 'Email',
  class_or_group: 'Kelas / Kelompok',
  title: 'Judul Pengumpulan',
  notes: 'Catatan',
  attachments: 'Lampiran Berkas',
};

export interface SubmissionErrorBannerProps {
  error: AppApiError;
}

export function SubmissionErrorBanner({ error }: SubmissionErrorBannerProps) {
  const fieldEntries = error.fieldErrors ? Object.entries(error.fieldErrors) : [];

  return (
    <View style={styles.container} accessibilityRole="alert">
      <View style={styles.header}>
        <AppIcon name="error" size={18} color={COLORS.error} />
        <AppText variant="label" color="error" style={styles.title}>
          Pengiriman belum berhasil
        </AppText>
      </View>

      <AppText variant="bodySmall" color="text">
        {error.message}
      </AppText>

      {fieldEntries.length > 0 ? (
        <View style={styles.fieldList}>
          {fieldEntries.map(([fieldKey, message]) => (
            <View key={fieldKey} style={styles.fieldRow}>
              <AppText variant="caption" color="error">
                {FIELD_LABEL_MAP[fieldKey] ?? fieldKey}:
              </AppText>
              <AppText variant="bodySmall" color="error" style={styles.fieldMessage}>
                {message}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}

      <AppText variant="caption" color="textSecondary">
        Seluruh data dan daftar berkas yang Anda isi tetap tersimpan. Anda dapat mengubah data atau mencoba kirim kembali.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.errorSoft,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.error,
    borderRadius: RADIUS.input,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  title: {
    flex: 1,
  },
  fieldList: {
    gap: SPACING.xxs,
    marginTop: SPACING.xxs,
  },
  fieldRow: {
    gap: 2,
  },
  fieldMessage: {
    flex: 1,
  },
});

