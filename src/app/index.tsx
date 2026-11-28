import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { PageContainer } from '@/components/layout/PageContainer';
import { Screen } from '@/components/layout/Screen';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Loader } from '@/components/ui/Loader';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { StateView } from '@/components/ui/StateView';
import { ENV } from '@/config/env';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, RADIUS, SPACING } from '@/constants/spacing';
import { useSubmissionDraft } from '@/features/submissions/context/SubmissionDraftContext';
import { TaskCard } from '@/features/tasks/components/TaskCard';
import { useActiveTasks } from '@/features/tasks/hooks/useActiveTasks';
import { TaskStatus } from '@/features/tasks/types/task.types';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { isAppApiError } from '@/types/api.types';

export default function HomeScreen() {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const { data: tasks, isLoading, isError, error, isRefetching, refetch } = useActiveTasks();
  const { hasDraftForTask, submittedReceiptsByTask } = useSubmissionDraft();

  const handleOpenDetail = (taskId: string) => {
    router.push({ pathname: '/task/[id]', params: { id: taskId } });
  };

  const handleStartSubmission = (taskId: string) => {
    router.push({ pathname: '/submission/form', params: { taskId } });
  };

  const resolveEffectiveStatus = (taskId: string, serverStatus: TaskStatus): TaskStatus => {
    const receipt = submittedReceiptsByTask[taskId];
    if (receipt) {
      return receipt.status === 'late' ? 'late' : 'submitted';
    }
    return serverStatus;
  };

  const brandHeader = (
    <View style={styles.headerOuter}>
      <PageContainer style={styles.headerInner}>
        <View style={styles.brandGroup}>
          <View style={styles.brandIcon}>
            <AppIcon name="task" size={20} color={COLORS.primary} />
          </View>
          <View>
            <AppText variant="h3">{ENV.appName}</AppText>
            <AppText variant="caption" color="textSecondary">
              Pengumpulan Tugas Digital
            </AppText>
          </View>
        </View>
      </PageContainer>
    </View>
  );

  const errorMessage = isOffline
    ? 'Perangkat sedang offline. Sambungkan koneksi internet untuk memuat daftar tugas.'
    : isAppApiError(error)
      ? error.message
      : 'Gagal memuat daftar tugas. Silakan coba beberapa saat lagi.';

  const featuredTask = tasks && tasks.length > 0 ? tasks[0] : null;
  const secondaryTasks = tasks && tasks.length > 1 ? tasks.slice(1) : [];

  return (
    <Screen
      header={brandHeader}
      refreshing={isRefetching}
      onRefresh={() => {
        refetch().catch(() => {});
      }}
    >
      <View style={styles.content}>
        {isOffline ? <OfflineBanner /> : null}

        <View style={styles.introSection}>
          <AppText variant="h1">Tugas Aktif</AppText>
          <AppText variant="body" color="textSecondary">
            Periksa instruksi tugas dan kirimkan berkas Anda sebelum tenggat waktu berakhir.
          </AppText>
        </View>

        {isLoading ? (
          <Loader message="Memuat daftar tugas aktif..." />
        ) : isError ? (
          <StateView
            icon={isOffline ? 'offline' : 'error'}
            tone={isOffline ? 'warning' : 'error'}
            title={isOffline ? 'Tidak ada koneksi internet' : 'Gagal memuat tugas'}
            description={errorMessage}
            actionLabel="Coba Lagi"
            onAction={() => {
              refetch().catch(() => {});
            }}
          />
        ) : !featuredTask ? (
          <StateView
            icon="task"
            tone="neutral"
            title="Belum ada tugas aktif"
            description="Saat ini belum ada tugas yang dibuka untuk dikumpulkan. Anda dapat memuat ulang halaman untuk memeriksa pembaruan."
            actionLabel="Muat Ulang"
            onAction={() => {
              refetch().catch(() => {});
            }}
          />
        ) : (
          <View style={styles.taskListSection}>
            <TaskCard
              task={featuredTask}
              effectiveStatus={resolveEffectiveStatus(featuredTask.id, featuredTask.status)}
              featured
              hasDraft={hasDraftForTask(featuredTask.id)}
              onOpenDetail={handleOpenDetail}
              onStartSubmission={handleStartSubmission}
            />

            {secondaryTasks.length > 0 ? (
              <View style={styles.secondarySection}>
                <AppText variant="h3">Tugas Lainnya</AppText>
                <View style={styles.secondaryList}>
                  {secondaryTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      effectiveStatus={resolveEffectiveStatus(task.id, task.status)}
                      hasDraft={hasDraftForTask(task.id)}
                      onOpenDetail={handleOpenDetail}
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerOuter: {
    backgroundColor: COLORS.background,
    borderBottomWidth: BORDER_WIDTH.default,
    borderBottomColor: COLORS.border,
  },
  headerInner: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.input,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: SPACING.xl,
  },
  introSection: {
    gap: SPACING.xs,
  },
  taskListSection: {
    gap: SPACING.xxl,
  },
  secondarySection: {
    gap: SPACING.md,
  },
  secondaryList: {
    gap: SPACING.sm,
  },
});
