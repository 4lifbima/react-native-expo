import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, RADIUS, SPACING } from '@/constants/spacing';
import { TaskStatusBadge } from '@/features/tasks/components/TaskStatusBadge';
import { Task, TaskStatus } from '@/features/tasks/types/task.types';
import { formatDateTimeId } from '@/lib/date-utils';
import { formatAllowedFormatsLabel } from '@/lib/file-validation';
import { formatFileSize } from '@/utils/format';

export interface TaskCardProps {
  task: Task;
  effectiveStatus: TaskStatus;
  featured?: boolean;
  hasDraft?: boolean;
  onOpenDetail: (taskId: string) => void;
  onStartSubmission?: (taskId: string) => void;
}

export function TaskCard({
  task,
  effectiveStatus,
  featured = false,
  hasDraft = false,
  onOpenDetail,
  onStartSubmission,
}: TaskCardProps) {
  const canSubmit = effectiveStatus === 'active' || effectiveStatus === 'late';
  const formatSummary = formatAllowedFormatsLabel(task.allowedMimeTypes);
  const fileConstraintSummary = `${formatSummary} • Maks. ${formatFileSize(task.maxFileSizeBytes)} • Maks. ${task.maxFiles} berkas`;

  if (!featured) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Buka detail tugas ${task.title}`}
        onPress={() => onOpenDetail(task.id)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        <View style={styles.topRow}>
          <TaskStatusBadge status={effectiveStatus} />
          {hasDraft ? (
            <View style={styles.draftInline}>
              <AppIcon name="info" size={14} color={COLORS.primary} />
              <AppText variant="caption" color="textSecondary">
                Draf tersimpan
              </AppText>
            </View>
          ) : null}
        </View>

        <View style={styles.compactHeader}>
          <AppText variant="h3" style={styles.compactTitle}>
            {task.title}
          </AppText>
          <AppIcon name="chevronRight" size={20} color={COLORS.textTertiary} />
        </View>

        <AppText variant="bodySmall" color="textSecondary" numberOfLines={2}>
          {task.description}
        </AppText>

        <View style={styles.metaList}>
          <View style={styles.metaRow}>
            <AppIcon name="deadline" size={16} color={COLORS.textSecondary} />
            <AppText variant="bodySmall" color="textSecondary" style={styles.metaText}>
              Tenggat: {formatDateTimeId(task.deadlineAt)}
            </AppText>
          </View>
          <View style={styles.metaRow}>
            <AppIcon name="attachment" size={16} color={COLORS.textSecondary} />
            <AppText variant="bodySmall" color="textSecondary" style={styles.metaText}>
              {fileConstraintSummary}
            </AppText>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.featuredCard}>
      <View style={styles.topRow}>
        <TaskStatusBadge status={effectiveStatus} />
        <AppText variant="caption" color="textSecondary">
          {task.programName}
        </AppText>
      </View>

      <View style={styles.titleSection}>
        <AppText variant="h2">{task.title}</AppText>
        <AppText variant="body" color="textSecondary">
          {task.description}
        </AppText>
      </View>

      <Divider spacing="none" />

      <View style={styles.metaList}>
        <View style={styles.metaRow}>
          <AppIcon name="deadline" size={18} color={COLORS.primary} />
          <View style={styles.metaValueGroup}>
            <AppText variant="caption" color="textTertiary">
              Tenggat Pengumpulan
            </AppText>
            <AppText variant="label" color="text">
              {formatDateTimeId(task.deadlineAt)}
            </AppText>
          </View>
        </View>

        <View style={styles.metaRow}>
          <AppIcon name="attachment" size={18} color={COLORS.textSecondary} />
          <View style={styles.metaValueGroup}>
            <AppText variant="caption" color="textTertiary">
              Ketentuan Berkas
            </AppText>
            <AppText variant="bodySmall" color="text">
              {fileConstraintSummary}
            </AppText>
          </View>
        </View>
      </View>

      {hasDraft ? (
        <View style={styles.draftBanner}>
          <AppIcon name="info" size={16} color={COLORS.primary} />
          <AppText variant="bodySmall" color="textSecondary" style={styles.metaText}>
            Anda memiliki draf pengisian tersimpan untuk tugas ini.
          </AppText>
        </View>
      ) : null}

      <View style={styles.ctaGroup}>
        {onStartSubmission ? (
          <Button
            label={hasDraft ? 'Lanjutkan Pengumpulan' : 'Kumpulkan Tugas'}
            variant="primary"
            rightIcon="chevronRight"
            disabled={!canSubmit}
            onPress={() => onStartSubmission(task.id)}
          />
        ) : null}

        <Button
          label="Lihat Detail & Instruksi"
          variant="secondary"
          leftIcon="detail"
          onPress={() => onOpenDetail(task.id)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  cardPressed: {
    backgroundColor: COLORS.surfaceSubtle,
    borderColor: COLORS.borderStrong,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  titleSection: {
    gap: SPACING.xs,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  compactTitle: {
    flex: 1,
  },
  metaList: {
    gap: SPACING.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  metaValueGroup: {
    flex: 1,
    gap: 2,
  },
  metaText: {
    flex: 1,
  },
  draftInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  draftBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  ctaGroup: {
    gap: SPACING.sm,
    marginTop: SPACING.xxs,
  },
});

