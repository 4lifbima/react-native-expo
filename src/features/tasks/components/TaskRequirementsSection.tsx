import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { COLORS } from '@/constants/colors';
import { IconName } from '@/constants/icons';
import { BORDER_WIDTH, RADIUS, SPACING } from '@/constants/spacing';
import { Task } from '@/features/tasks/types/task.types';
import { formatDateTimeId } from '@/lib/date-utils';
import { formatAllowedFormatsLabel } from '@/lib/file-validation';
import { formatFileSize } from '@/utils/format';

export interface TaskRequirementsSectionProps {
  task: Task;
}

interface RequirementRowProps {
  icon: IconName;
  label: string;
  value: string;
  highlightIcon?: boolean;
}

function RequirementRow({ icon, label, value, highlightIcon = false }: RequirementRowProps) {
  return (
    <View style={styles.row}>
      <View style={[styles.iconWrap, highlightIcon && styles.iconWrapHighlight]}>
        <AppIcon
          name={icon}
          size={18}
          color={highlightIcon ? COLORS.primary : COLORS.textSecondary}
        />
      </View>
      <View style={styles.rowText}>
        <AppText variant="caption" color="textTertiary">
          {label}
        </AppText>
        <AppText variant="label" color="text">
          {value}
        </AppText>
      </View>
    </View>
  );
}

export function TaskRequirementsSection({ task }: TaskRequirementsSectionProps) {
  return (
    <View style={styles.container}>
      <AppText variant="h3">Ketentuan Pengumpulan</AppText>

      <View style={styles.surface}>
        <RequirementRow
          icon="deadline"
          label="Tenggat Waktu"
          value={formatDateTimeId(task.deadlineAt)}
          highlightIcon
        />
        <RequirementRow
          icon="detail"
          label="Format Berkas Diizinkan"
          value={formatAllowedFormatsLabel(task.allowedMimeTypes)}
        />
        <RequirementRow
          icon="attachment"
          label="Ukuran & Jumlah Maksimum"
          value={`Maks. ${formatFileSize(task.maxFileSizeBytes)} per berkas • Maks. ${task.maxFiles} berkas`}
        />
      </View>

      <View style={styles.serverTimeNote}>
        <AppIcon name="info" size={16} color={COLORS.textSecondary} />
        <AppText variant="bodySmall" color="textSecondary" style={styles.noteText}>
          Status ketepatan waktu dan keterlambatan pengumpulan ditentukan berdasarkan waktu server.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  surface: {
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapHighlight: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primarySoft,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  serverTimeNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.xxs,
  },
  noteText: {
    flex: 1,
  },
});

