import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FilePicker } from '@/components/form/FilePicker';
import { FormField } from '@/components/form/FormField';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Divider } from '@/components/ui/Divider';
import { Loader } from '@/components/ui/Loader';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { StateView } from '@/components/ui/StateView';
import { COLORS } from '@/constants/colors';
import { RADIUS, SPACING } from '@/constants/spacing';
import { useSubmissionDraft } from '@/features/submissions/context/SubmissionDraftContext';
import {
  createSubmissionFormSchema,
  DEFAULT_SUBMISSION_VALUES,
  hasNonEmptySubmissionInput,
  SUBMISSION_LIMITS,
} from '@/features/submissions/schemas/submissionSchema';
import {
  SelectedAttachment,
  SubmissionFormValues,
} from '@/features/submissions/types/submission.types';
import { useTaskDetail } from '@/features/tasks/hooks/useTaskDetail';
import { parseTaskIdParam } from '@/features/tasks/schemas/taskSchemas';
import { Task } from '@/features/tasks/types/task.types';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import {
  pickTaskDocuments,
  RejectedFileItem,
  validateCandidateFiles,
} from '@/lib/file-utils';
import { isAppApiError } from '@/types/api.types';

interface SubmissionFormBodyProps {
  task: Task;
}

function SubmissionFormBody({ task }: SubmissionFormBodyProps) {
  const router = useRouter();
  const navigation = useNavigation();
  const { isOffline } = useNetworkStatus();
  const { getDraft, loadPersistedDraft, saveDraft, clearDraft, submittedReceiptsByTask } =
    useSubmissionDraft();

  const existingDraft = getDraft(task.id);
  const schema = useMemo(
    () => createSubmissionFormSchema(task.fieldConfig),
    [task.fieldConfig]
  );

  const [attachments, setAttachments] = useState<SelectedAttachment[]>(
    () => existingDraft?.attachments ?? []
  );
  const [attachmentsTouched, setAttachmentsTouched] = useState(false);
  const [pickerError, setPickerError] = useState<string | undefined>(undefined);
  const [rejectedFiles, setRejectedFiles] = useState<RejectedFileItem[]>([]);
  const [restoredDraftNotice, setRestoredDraftNotice] = useState(false);
  const [leaveDialogVisible, setLeaveDialogVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const pendingNavActionRef = useRef<Parameters<typeof navigation.dispatch>[0] | null>(null);

  const {
    control,
    reset,
    getValues,
    handleSubmit,
    formState: { isValid },
  } = useForm<SubmissionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: existingDraft?.values ?? DEFAULT_SUBMISSION_VALUES,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });

  // Restore text-only persisted draft when returning to a task without an in-memory draft.
  useEffect(() => {
    if (existingDraft) {
      return;
    }

    let mounted = true;
    loadPersistedDraft(task.id)
      .then((persisted) => {
        if (!mounted || !persisted) {
          return;
        }
        if (hasNonEmptySubmissionInput(persisted, [])) {
          reset(persisted);
          setRestoredDraftNotice(true);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [existingDraft, loadPersistedDraft, reset, task.id]);

  const watchedValues = useWatch({ control });
  const currentFormValues: SubmissionFormValues = {
    ...DEFAULT_SUBMISSION_VALUES,
    ...watchedValues,
  };
  const hasAnyInput = hasNonEmptySubmissionInput(currentFormValues, attachments);
  const isSubmittedInSession = Boolean(submittedReceiptsByTask[task.id]);
  const shouldPreventRemove = hasAnyInput && !isExiting && !isSubmittedInSession;

  usePreventRemove(shouldPreventRemove, ({ data }) => {
    pendingNavActionRef.current = data.action;
    setLeaveDialogVisible(true);
  });

  useEffect(() => {
    if (!isExiting) {
      return;
    }

    const pendingAction = pendingNavActionRef.current;
    pendingNavActionRef.current = null;

    if (pendingAction) {
      navigation.dispatch(pendingAction);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }, [isExiting, navigation, router]);

  const beginExitNavigation = () => {
    setLeaveDialogVisible(false);
    setIsExiting(true);
  };

  const handleBackPress = () => {
    if (shouldPreventRemove) {
      pendingNavActionRef.current = null;
      setLeaveDialogVisible(true);
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({ pathname: '/task/[id]', params: { id: task.id } });
    }
  };

  const handleSaveDraftAndExit = () => {
    saveDraft({
      taskId: task.id,
      values: getValues(),
      attachments,
      persistText: true,
    });
    beginExitNavigation();
  };

  const handleDiscardAndExit = () => {
    clearDraft(task.id).catch(() => {});
    beginExitNavigation();
  };

  const handlePickFiles = async () => {
    setAttachmentsTouched(true);
    setPickerError(undefined);

    const pickResult = await pickTaskDocuments({
      allowedMimeTypes: task.allowedMimeTypes,
      multiple: task.maxFiles > 1,
    });

    if (pickResult.errorMessage) {
      setPickerError(pickResult.errorMessage);
      return;
    }

    if (pickResult.canceled || pickResult.files.length === 0) {
      return;
    }

    const { accepted, rejected } = validateCandidateFiles(pickResult.files, attachments, {
      allowedMimeTypes: task.allowedMimeTypes,
      maxFileSizeBytes: task.maxFileSizeBytes,
      maxFiles: task.maxFiles,
    });

    if (accepted.length > 0) {
      setAttachments((prev) => [...prev, ...accepted]);
    }
    setRejectedFiles(rejected);
  };

  const handleReplaceFile = async (attachmentId: string) => {
    setAttachmentsTouched(true);
    setPickerError(undefined);

    const pickResult = await pickTaskDocuments({
      allowedMimeTypes: task.allowedMimeTypes,
      multiple: false,
    });

    if (pickResult.errorMessage) {
      setPickerError(pickResult.errorMessage);
      return;
    }

    if (pickResult.canceled || pickResult.files.length === 0) {
      return;
    }

    const otherAttachments = attachments.filter((item) => item.id !== attachmentId);
    const { accepted, rejected } = validateCandidateFiles(
      pickResult.files.slice(0, 1),
      otherAttachments,
      {
        allowedMimeTypes: task.allowedMimeTypes,
        maxFileSizeBytes: task.maxFileSizeBytes,
        maxFiles: task.maxFiles,
      }
    );

    if (accepted.length > 0) {
      const replacement = accepted[0];
      setAttachments((prev) =>
        prev.map((item) => (item.id === attachmentId ? replacement : item))
      );
      setRejectedFiles([]);
    } else if (rejected.length > 0) {
      setRejectedFiles(rejected);
    }
  };

  const handleRemoveFile = (attachmentId: string) => {
    setAttachmentsTouched(true);
    setAttachments((prev) => prev.filter((item) => item.id !== attachmentId));
  };

  const handleProceedToReview = handleSubmit((validValues) => {
    setAttachmentsTouched(true);
    if (attachments.length === 0) {
      setPickerError('Lampirkan minimal satu berkas sesuai ketentuan tugas.');
      return;
    }

    saveDraft({
      taskId: task.id,
      values: validValues,
      attachments,
      persistText: true,
    });

    router.push({
      pathname: '/submission/review',
      params: { taskId: task.id },
    });
  });

  const attachmentValidationMessage =
    pickerError ??
    (attachmentsTouched && attachments.length === 0
      ? 'Lampirkan minimal satu berkas sesuai ketentuan tugas.'
      : undefined);

  const canProceed = isValid && attachments.length > 0;

  return (
    <Screen
      keyboardAware
      header={
        <Header
          title="Form Pengumpulan"
          subtitle={task.title}
          onBack={handleBackPress}
        />
      }
      footer={
        <View style={styles.footerWrap}>
          <Button
            label="Tinjau & Kirim"
            variant="primary"
            rightIcon="chevronRight"
            disabled={!canProceed}
            onPress={handleProceedToReview}
          />
          {!canProceed ? (
            <AppText variant="caption" color="textSecondary" style={styles.footerHint}>
              Lengkapi seluruh kolom wajib, pilih minimal 1 berkas, dan setujui pernyataan untuk melanjutkan.
            </AppText>
          ) : null}
        </View>
      }
    >
      <View style={styles.formContainer}>
        {isOffline ? <OfflineBanner /> : null}

        {restoredDraftNotice ? (
          <View style={styles.draftRestoredBanner}>
            <AppIcon name="info" size={16} color={COLORS.primary} />
            <AppText variant="bodySmall" color="textSecondary" style={styles.noticeText}>
              Isian teks dari draf sebelumnya berhasil dipulihkan. Pastikan Anda memilih kembali berkas lampiran sebelum mengirim.
            </AppText>
          </View>
        ) : null}

        {/* Section 1: Identitas Peserta */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <AppText variant="h3">1. Identitas Peserta</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Pastikan nama dan identitas sesuai data pendaftaran Anda.
            </AppText>
          </View>

          <FormField
            control={control}
            name="participantName"
            label="Nama Lengkap"
            required
            leftIcon="user"
            placeholder="Contoh: Nadia Kusuma"
            autoCapitalize="words"
            autoComplete="name"
            returnKeyType="next"
          />

          <FormField
            control={control}
            name="participantIdentifier"
            label={task.fieldConfig.participantIdentifierLabel}
            required
            placeholder={task.fieldConfig.participantIdentifierPlaceholder}
            autoCapitalize="characters"
            returnKeyType="next"
          />

          {task.fieldConfig.showEmail ? (
            <FormField
              control={control}
              name="email"
              label="Alamat Email"
              required={task.fieldConfig.requireEmail}
              optional={!task.fieldConfig.requireEmail}
              leftIcon="email"
              placeholder="Contoh: nadia@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              returnKeyType="next"
            />
          ) : null}

          {task.fieldConfig.showClassOrGroup ? (
            <FormField
              control={control}
              name="classOrGroup"
              label={task.fieldConfig.classOrGroupLabel}
              required={task.fieldConfig.requireClassOrGroup}
              optional={!task.fieldConfig.requireClassOrGroup}
              placeholder={task.fieldConfig.classOrGroupPlaceholder}
              returnKeyType="next"
            />
          ) : null}
        </View>

        <Divider />

        {/* Section 2: Informasi Pengumpulan */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <AppText variant="h3">2. Informasi Pengumpulan</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Tuliskan judul tugas atau ringkasan nama pengumpulan Anda.
            </AppText>
          </View>

          <FormField
            control={control}
            name="title"
            label="Judul Tugas / Pengumpulan"
            required
            placeholder="Contoh: Analisis Alur Pengguna — Studi Kasus 01"
            returnKeyType="next"
          />
        </View>

        <Divider />

        {/* Section 3: Lampiran Berkas */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <AppText variant="h3">3. Lampiran Berkas</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Periksa format dan ukuran berkas sebelum mengunggah. Validasi akhir tetap dilakukan oleh server.
            </AppText>
          </View>

          <FilePicker
            attachments={attachments}
            allowedMimeTypes={task.allowedMimeTypes}
            maxFileSizeBytes={task.maxFileSizeBytes}
            maxFiles={task.maxFiles}
            error={attachmentValidationMessage}
            rejectedFiles={rejectedFiles}
            onDismissRejected={() => setRejectedFiles([])}
            onPickFiles={handlePickFiles}
            onReplaceFile={handleReplaceFile}
            onRemoveFile={handleRemoveFile}
          />
        </View>

        <Divider />

        {/* Section 4: Catatan Tambahan */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <AppText variant="h3">4. Catatan Tambahan</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Tambahkan informasi singkat untuk penilai bila diperlukan.
            </AppText>
          </View>

          <FormField
            control={control}
            name="notes"
            label="Catatan"
            optional
            multiline
            placeholder="Contoh: Berkas utama pada file pertama, lampiran diagram pada file kedua."
            showCharCount
            maxCharCount={SUBMISSION_LIMITS.maxNotesLength}
          />
        </View>

        <Divider />

        {/* Section 5: Pernyataan */}
        <View style={styles.section}>
          <AppText variant="h3">5. Pernyataan Pengumpulan</AppText>

          <Controller
            control={control}
            name="declarationAccepted"
            render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
              <Checkbox
                checked={value}
                onChange={(nextValue) => {
                  onChange(nextValue);
                  onBlur();
                }}
                error={error?.message}
                label="Saya menyatakan bahwa data dan berkas tugas yang saya unggah adalah benar, lengkap, dan siap untuk diperiksa."
              />
            )}
          />
        </View>
      </View>

      <ConfirmDialog
        visible={leaveDialogVisible}
        title="Keluar dari formulir?"
        description="Data yang Anda isi belum dikirim. Anda dapat menyimpan isian teks sebagai draf atau membuang perubahan."
        icon="warning"
        onDismiss={() => setLeaveDialogVisible(false)}
        actions={[
          {
            label: 'Simpan Draf & Keluar',
            variant: 'primary',
            onPress: handleSaveDraftAndExit,
          },
          {
            label: 'Tetap di Formulir',
            variant: 'secondary',
            onPress: () => setLeaveDialogVisible(false),
          },
          {
            label: 'Buang Perubahan',
            variant: 'destructive',
            onPress: handleDiscardAndExit,
          },
        ]}
      />
    </Screen>
  );
}

export default function SubmissionFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ taskId?: string | string[] }>();
  const taskId = parseTaskIdParam(params.taskId);
  const { isOffline } = useNetworkStatus();
  const { data: task, isLoading, isError, error, refetch } = useTaskDetail(taskId);

  const handleFallbackBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (!taskId) {
    return (
      <Screen header={<Header title="Form Pengumpulan" onBack={handleFallbackBack} />}>
        <StateView
          icon="error"
          tone="error"
          title="Tugas tidak ditemukan"
          description="Pilih tugas aktif dari beranda untuk membuka formulir pengumpulan."
          actionLabel="Kembali ke Beranda"
          onAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  if (isLoading) {
    return (
      <Screen header={<Header title="Form Pengumpulan" onBack={handleFallbackBack} />}>
        <Loader message="Menyiapkan formulir pengumpulan..." />
      </Screen>
    );
  }

  if (isError || !task) {
    return (
      <Screen header={<Header title="Form Pengumpulan" onBack={handleFallbackBack} />}>
        <StateView
          icon={isOffline ? 'offline' : 'error'}
          tone={isOffline ? 'warning' : 'error'}
          title="Gagal menyiapkan formulir"
          description={
            isOffline
              ? 'Perangkat sedang offline. Sambungkan internet lalu coba lagi.'
              : isAppApiError(error)
                ? error.message
                : 'Detail tugas tidak dapat dimuat.'
          }
          actionLabel="Coba Lagi"
          onAction={() => {
            refetch().catch(() => {});
          }}
          secondaryActionLabel="Kembali ke Beranda"
          onSecondaryAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  if (task.status === 'closed' || task.status === 'upcoming') {
    return (
      <Screen header={<Header title="Form Pengumpulan" onBack={handleFallbackBack} />}>
        <StateView
          icon="info"
          tone="neutral"
          title={
            task.status === 'upcoming'
              ? 'Pengumpulan belum dibuka'
              : 'Pengumpulan telah ditutup'
          }
          description={
            task.status === 'upcoming'
              ? 'Tugas ini belum memasuki masa pengumpulan. Periksa kembali detail tugas untuk melihat jadwal.'
              : 'Masa pengumpulan untuk tugas ini telah berakhir.'
          }
          actionLabel="Kembali ke Beranda"
          onAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  return <SubmissionFormBody task={task} />;
}

const styles = StyleSheet.create({
  formContainer: {
    gap: SPACING.xl,
  },
  section: {
    gap: SPACING.md,
  },
  sectionHeading: {
    gap: SPACING.xxs,
  },
  draftRestoredBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.input,
    padding: SPACING.md,
  },
  noticeText: {
    flex: 1,
  },
  footerWrap: {
    gap: SPACING.xs,
  },
  footerHint: {
    textAlign: 'center',
  },
});
