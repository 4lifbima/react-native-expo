import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import { submitTaskSubmission } from '@/features/submissions/api/submissionsApi';
import { useSubmissionDraft } from '@/features/submissions/context/SubmissionDraftContext';
import {
  CreateSubmissionPayload,
  SubmissionReceipt,
} from '@/features/submissions/types/submission.types';
import { TASK_QUERY_KEYS } from '@/features/tasks/hooks/useActiveTasks';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { verifyAttachmentsAvailable } from '@/lib/file-utils';
import { AppApiError } from '@/types/api.types';

/**
 * Handles task submission with strict double-submit protection,
 * pre-flight offline and file availability verification, and
 * confirmation-only state transitions.
 */
export function useSubmitTask() {
  const queryClient = useQueryClient();
  const { recordSubmissionSuccess } = useSubmissionDraft();
  const { isOffline } = useNetworkStatus();
  const inFlightLockRef = useRef(false);

  const mutation = useMutation<SubmissionReceipt, AppApiError, CreateSubmissionPayload>({
    retry: false,
    mutationFn: async (payload) => {
      if (inFlightLockRef.current) {
        throw new AppApiError({
          code: 'CONFLICT',
          message: 'Pengiriman sedang diproses. Mohon tunggu hingga selesai.',
          retryable: false,
        });
      }

      inFlightLockRef.current = true;
      try {
        if (isOffline) {
          throw new AppApiError({
            code: 'OFFLINE',
            message:
              'Perangkat sedang tidak terhubung ke internet. Data Anda tetap tersimpan; sambungkan jaringan lalu coba kirim kembali.',
            retryable: true,
          });
        }

        if (payload.attachments.length === 0) {
          throw new AppApiError({
            code: 'VALIDATION_ERROR',
            message: 'Minimal satu berkas lampiran wajib dipilih sebelum mengirim.',
            retryable: false,
          });
        }

        const availability = await verifyAttachmentsAvailable(payload.attachments);
        if (!availability.available) {
          const names = availability.missingFileNames.join(', ');
          throw new AppApiError({
            code: 'FILE_UNAVAILABLE',
            message: `Berkas berikut tidak lagi tersedia di perangkat: ${names}. Kembali ke formulir untuk memilih ulang berkas tanpa kehilangan isian lainnya.`,
            retryable: false,
          });
        }

        const receipt = await submitTaskSubmission(payload);
        await recordSubmissionSuccess(receipt);
        queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.active() }).catch(() => {});
        return receipt;
      } finally {
        inFlightLockRef.current = false;
      }
    },
  });

  return mutation;
}

