import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { Loader } from '@/components/ui/Loader';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { StateView } from '@/components/ui/StateView';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, RADIUS, SPACING } from '@/constants/spacing';
import { useSubmissionDraft } from '@/features/submissions/context/SubmissionDraftContext';
import { TaskRequirementsSection } from '@/features/tasks/components/TaskRequirementsSection';
import { TaskStatusBadge } from '@/features/tasks/components/TaskStatusBadge';
import { useTaskDetail } from '@/features/tasks/hooks/useTaskDetail';
import { parseTaskIdParam } from '@/features/tasks/schemas/taskSchemas';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { isAppApiError } from '@/types/api.types';

export default function TaskDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const taskId = parseTaskIdParam(params.id);
  const { isOffline } = useNetworkStatus();
  const { hasDraftForTask, submittedReceiptsByTask } = useSubmissionDraft();

  const {
    data: task,
    isLoading,
    isError,
    error,
    isRefetching,
    refetch,
  } = useTaskDetail(taskId);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (!taskId) {
    return (
      <Screen header={<Header title="Detail Tugas" onBack={handleBack} />}>
        <StateView
          icon="error"
          tone="error"
          title="Tautan tugas tidak valid"
          description="Nomor identitas tugas tidak dikenali. Kembali ke beranda untuk memilih tugas yang tersedia."
          actionLabel="Kembali ke Beranda"
          onAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  const submittedReceipt = task ? submittedReceiptsByTask[task.id] : undefined;
  const effectiveStatus = submittedReceipt
    ? submittedReceipt.status === 'late'
      ? 'late'
      : 'submitted'
    : task?.status ?? 'active';

  const canStartSubmission =
    Boolean(task) && (effectiveStatus === 'active' || effectiveStatus === 'late');
  const hasDraft = task ? hasDraftForTask(task.id) : false;

  const footer = task ? (
    <View style={styles.footerWrap}>
      {!canStartSubmission ? (
        <AppText variant="caption" color="textSecondary" style={styles.footerNotice}>
          {effectiveStatus === 'submitted'
            ? 'Tugas ini sudah berhasil dikirim pada sesi ini.'
            : effectiveStatus === 'upcoming'
              ? 'Pengumpulan untuk tugas ini belum dibuka.'
              : 'Pengumpulan untuk tugas ini sudah ditutup.'}
        </AppText>
      ) : null}

      <Button
        label={hasDraft ? 'Lanjutkan Pengumpulan' : 'Mulai Pengumpulan'}
        variant="primary"
        rightIcon="chevronRight"
        disabled={!canStartSubmission}
        onPress={() => {
          router.push({ pathname: '/submission/form', params: { taskId: task.id } });
        }}
      />
    </View>
  ) : undefined;

  return (
    <Screen
      header={<Header title="Detail Tugas" onBack={handleBack} />}
      footer={footer}
      refreshing={isRefetching}
      onRefresh={() => {
        refetch().catch(() => {});
      }}
    >
      <View style={styles.content}>
        {isOffline ? <OfflineBanner /> : null}

        {isLoading ? (
          <Loader message="Memuat detail tugas..." />
        ) : isError || !task ? (
          <StateView
            icon={isOffline ? 'offline' : 'error'}
            tone={isOffline ? 'warning' : 'error'}
            title={
              isAppApiError(error) && error.code === 'NOT_FOUND'
                ? 'Tugas tidak ditemukan'
                : 'Gagal memuat detail tugas'
            }
            description={
              isOffline
                ? 'Perangkat sedang offline. Sambungkan internet lalu coba muat ulang.'
                : isAppApiError(error)
                  ? error.message
                  : 'Terjadi kendala saat mengambil instruksi tugas.'
            }
            actionLabel="Coba Lagi"
            onAction={() => {
              refetch().catch(() => {});
            }}
            secondaryActionLabel="Kembali ke Beranda"
            onSecondaryAction={() => router.replace('/')}
          />
        ) : (
          <View style={styles.detailBody}>
            <View style={styles.headerMeta}>
              <TaskStatusBadge status={effectiveStatus} />
              <AppText variant="caption" color="textSecondary">
                {task.programName}
              </AppText>
            </View>

            <View style={styles.titleBlock}>
              <AppText variant="h1">{task.title}</AppText>
              <AppText variant="body" color="textSecondary">
                {task.description}
              </AppText>
            </View>

            <Divider />

            <View style={styles.section}>
              <AppText variant="h3">Instruksi Pengerjaan</AppText>
              {task.instructions.length > 0 ? (
                <View style={styles.instructionList}>
                  {task.instructions.map((instruction, index) => (
                    <View key={`${index}-${instruction.slice(0, 16)}`} style={styles.instructionRow}>
                      <View style={styles.stepIndex}>
                        <AppText variant="caption" color="text">
                          {index + 1}
                        </AppText>
                      </View>
                      <AppText variant="body" color="text" style={styles.instructionText}>
                        {instruction}
                      </AppText>
                    </View>
                  ))}
                </View>
              ) : (
                <AppText variant="bodySmall" color="textSecondary">
                  Ikuti ketentuan berkas dan tenggat waktu di bawah ini untuk mengumpulkan tugas Anda.
                </AppText>
              )}
            </View>

            <Divider />

            <TaskRequirementsSection task={task} />
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: SPACING.lg,
  },
  detailBody: {
    gap: SPACING.xl,
  },
  headerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  titleBlock: {
    gap: SPACING.sm,
  },
  section: {
    gap: SPACING.md,
  },
  instructionList: {
    gap: SPACING.sm,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  stepIndex: {
    width: 24,
    height: 24,
    marginTop: 1,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionText: {
    flex: 1,
  },
  footerWrap: {
    gap: SPACING.xs,
  },
  footerNotice: {
    textAlign: 'center',
  },
});

