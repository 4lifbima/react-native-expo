import { useLocalSearchParams, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { FileItem } from '@/components/form/FileItem';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { Loader } from '@/components/ui/Loader';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { StateView } from '@/components/ui/StateView';
import { COLORS } from '@/constants/colors';
import { BORDER_WIDTH, RADIUS, SPACING } from '@/constants/spacing';
import { SubmissionErrorBanner } from '@/features/submissions/components/SubmissionErrorBanner';
import { SummaryRow } from '@/features/submissions/components/SummaryRow';
import { useSubmissionDraft } from '@/features/submissions/context/SubmissionDraftContext';
import { useSubmitTask } from '@/features/submissions/hooks/useSubmitTask';
import { useTaskDetail } from '@/features/tasks/hooks/useTaskDetail';
import { parseTaskIdParam } from '@/features/tasks/schemas/taskSchemas';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { formatDateTimeId } from '@/lib/date-utils';
import { normalizeSingleLineInput } from '@/utils/format';

export default function SubmissionReviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ taskId?: string | string[] }>();
  const taskId = parseTaskIdParam(params.taskId);
  const { isOffline } = useNetworkStatus();
  const { getDraft } = useSubmissionDraft();
  const { data: task, isLoading } = useTaskDetail(taskId);
  const submitMutation = useSubmitTask();

  const draft = taskId ? getDraft(taskId) : undefined;
  const isSubmitting = submitMutation.isPending;

  // Prevent accidentally navigating away while an upload request is actively in flight.
  usePreventRemove(isSubmitting, () => {});

  const handleBackToEdit = () => {
    if (isSubmitting) {
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else if (taskId) {
      router.replace({ pathname: '/submission/form', params: { taskId } });
    } else {
      router.replace('/');
    }
  };

  if (!taskId || (!isLoading && (!task || !draft))) {
    return (
      <Screen header={<Header title="Tinjau Pengumpulan" onBack={() => router.replace('/')} />}>
        <StateView
          icon="info"
          tone="neutral"
          title="Ringkasan pengumpulan belum tersedia"
          description="Silakan isi formulir pengumpulan terlebih dahulu sebelum meninjau dan mengirim tugas."
          actionLabel={taskId ? 'Buka Formulir' : 'Kembali ke Beranda'}
          onAction={() => {
            if (taskId) {
              router.replace({ pathname: '/submission/form', params: { taskId } });
            } else {
              router.replace('/');
            }
          }}
        />
      </Screen>
    );
  }

  if (isLoading || !task || !draft) {
    return (
      <Screen header={<Header title="Tinjau Pengumpulan" onBack={handleBackToEdit} />}>
        <Loader message="Memuat ringkasan pengumpulan..." />
      </Screen>
    );
  }

  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    try {
      await submitMutation.mutateAsync({
        taskId: task.id,
        taskTitle: task.title,
        participantName: draft.values.participantName,
        participantIdentifier: draft.values.participantIdentifier,
        email: draft.values.email,
        classOrGroup: draft.values.classOrGroup,
        title: draft.values.title,
        notes: draft.values.notes,
        attachments: draft.attachments,
        idempotencyKey: draft.idempotencyKey,
      });

      router.replace('/submission/success');
    } catch {
      // Error state is rendered inline via SubmissionErrorBanner while keeping all draft data.
    }
  };

  return (
    <Screen
      header={
        <Header
          title="Tinjau Pengumpulan"
          subtitle="Periksa kembali sebelum mengirim"
          onBack={isSubmitting ? undefined : handleBackToEdit}
        />
      }
      footer={
        <View style={styles.footerActions}>
          <Button
            label={submitMutation.isError ? 'Coba Kirim Kembali' : 'Kirim Tugas'}
            loadingLabel="Mengirim tugas..."
            variant="primary"
            leftIcon="send"
            loading={isSubmitting}
            disabled={isSubmitting}
            onPress={handleSubmit}
          />
          <Button
            label="Ubah Data"
            variant="secondary"
            disabled={isSubmitting}
            onPress={handleBackToEdit}
          />
        </View>
      }
    >
      <View style={styles.content}>
        {isOffline ? (
          <OfflineBanner message="Perangkat sedang offline. Sambungkan internet agar tugas dapat dikirim ke server." />
        ) : null}

        {submitMutation.error ? (
          <SubmissionErrorBanner error={submitMutation.error} />
        ) : null}

        <View style={styles.section}>
          <AppText variant="h3">Tugas Terkait</AppText>
          <View style={styles.groupSurface}>
            <SummaryRow label="Nama Tugas" value={task.title} />
            <Divider />
            <SummaryRow label="Tenggat Waktu" value={formatDateTimeId(task.deadlineAt)} />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="h3">Identitas Peserta</AppText>
          <View style={styles.groupSurface}>
            <SummaryRow
              label="Nama Lengkap"
              value={normalizeSingleLineInput(draft.values.participantName)}
            />
            <Divider />
            <SummaryRow
              label={task.fieldConfig.participantIdentifierLabel}
              value={normalizeSingleLineInput(draft.values.participantIdentifier)}
            />
            {draft.values.email.trim().length > 0 ? (
              <>
                <Divider />
                <SummaryRow
                  label="Alamat Email"
                  value={normalizeSingleLineInput(draft.values.email)}
                />
              </>
            ) : null}
            {draft.values.classOrGroup.trim().length > 0 ? (
              <>
                <Divider />
                <SummaryRow
                  label={task.fieldConfig.classOrGroupLabel}
                  value={normalizeSingleLineInput(draft.values.classOrGroup)}
                />
              </>
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="h3">Informasi Pengumpulan</AppText>
          <View style={styles.groupSurface}>
            <SummaryRow
              label="Judul Pengumpulan"
              value={normalizeSingleLineInput(draft.values.title)}
            />
            {draft.values.notes.length > 0 ? (
              <>
                <Divider />
                <SummaryRow label="Catatan Tambahan" value={draft.values.notes} />
              </>
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="h3">
            Lampiran Berkas ({draft.attachments.length})
          </AppText>
          <View style={styles.fileList}>
            {draft.attachments.map((file) => (
              <FileItem
                key={file.id}
                originalName={file.originalName}
                mimeType={file.mimeType}
                sizeBytes={file.sizeBytes}
              />
            ))}
          </View>
        </View>

        <View style={styles.declarationSummary}>
          <AppIcon name="success" size={18} color={COLORS.success} />
          <AppText variant="bodySmall" color="textSecondary" style={styles.declarationText}>
            Pernyataan kebenaran data dan kelengkapan berkas telah Anda setujui.
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: SPACING.xl,
  },
  section: {
    gap: SPACING.sm,
  },
  groupSurface: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.default,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  fileList: {
    gap: SPACING.xs,
  },
  declarationSummary: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.successSoft,
    borderRadius: RADIUS.input,
    padding: SPACING.md,
  },
  declarationText: {
    flex: 1,
  },
  footerActions: {
    gap: SPACING.sm,
  },
});

