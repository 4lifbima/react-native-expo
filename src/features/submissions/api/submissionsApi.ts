import { ENV } from '@/config/env';
import {
  CreateSubmissionPayload,
  SubmissionApiResponseDto,
  SubmissionReceipt,
  SubmissionStatus,
  UploadedAttachment,
} from '@/features/submissions/types/submission.types';
import { apiRequest } from '@/lib/api-client';
import { AppApiError } from '@/types/api.types';
import { normalizeSingleLineInput } from '@/utils/format';

interface ReactNativeMultipartFile {
  uri: string;
  name: string;
  type: string;
}

const VALID_SUBMISSION_STATUSES: ReadonlySet<SubmissionStatus> = new Set([
  'submitted',
  'late',
  'pending',
]);

const mockIdempotencyStore = new Map<string, SubmissionReceipt>();

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function normalizeSubmissionStatus(rawStatus: string | undefined): SubmissionStatus {
  const normalized = rawStatus?.trim().toLowerCase() as SubmissionStatus | undefined;
  if (normalized && VALID_SUBMISSION_STATUSES.has(normalized)) {
    return normalized;
  }
  return 'submitted';
}

/**
 * Constructs a multipart/form-data payload matching PRD Section 11.
 * - Normalizes single-line identity/title fields.
 * - Preserves `notes` text exactly as entered by the user.
 * - Appends file references without base64 encoding.
 */
export function buildSubmissionFormData(payload: CreateSubmissionPayload): FormData {
  const formData = new FormData();

  formData.append('task_id', payload.taskId);
  formData.append('participant_name', normalizeSingleLineInput(payload.participantName));
  formData.append(
    'participant_identifier',
    normalizeSingleLineInput(payload.participantIdentifier)
  );

  if (payload.email && payload.email.trim().length > 0) {
    formData.append('email', normalizeSingleLineInput(payload.email));
  }

  if (payload.classOrGroup && payload.classOrGroup.trim().length > 0) {
    formData.append('class_or_group', normalizeSingleLineInput(payload.classOrGroup));
  }

  formData.append('title', normalizeSingleLineInput(payload.title));

  if (payload.notes && payload.notes.length > 0) {
    formData.append('notes', payload.notes);
  }

  for (const attachment of payload.attachments) {
    if (attachment.webFile) {
      formData.append('attachments[]', attachment.webFile, attachment.originalName);
    } else {
      const nativeFile: ReactNativeMultipartFile = {
        uri: attachment.uri,
        name: attachment.originalName,
        type: attachment.mimeType || 'application/octet-stream',
      };
      formData.append('attachments[]', nativeFile as unknown as Blob);
    }
  }

  return formData;
}

function mapSubmissionResponseToReceipt(
  dto: SubmissionApiResponseDto,
  payload: CreateSubmissionPayload
): SubmissionReceipt {
  if (!dto || typeof dto.submission_id !== 'string' || dto.submission_id.trim().length === 0) {
    throw new AppApiError({
      code: 'SERVER_ERROR',
      message:
        'Server tidak mengembalikan nomor bukti pengumpulan yang valid. Silakan coba kirim ulang.',
      retryable: true,
    });
  }

  const attachments: UploadedAttachment[] =
    Array.isArray(dto.attachments) && dto.attachments.length > 0
      ? dto.attachments.map((item) => ({
          id: item.id,
          originalName: item.original_name,
          mimeType: item.mime_type,
          sizeBytes: item.size_bytes,
          fileUrl: item.file_url,
        }))
      : payload.attachments.map((item) => ({
          id: item.id,
          originalName: item.originalName,
          mimeType: item.mimeType,
          sizeBytes: item.sizeBytes,
        }));

  return {
    submissionId: dto.submission_id.trim(),
    taskId: dto.task_id ?? payload.taskId,
    taskTitle: payload.taskTitle,
    participantName: normalizeSingleLineInput(payload.participantName),
    participantIdentifier: normalizeSingleLineInput(payload.participantIdentifier),
    email: payload.email?.trim() ? normalizeSingleLineInput(payload.email) : undefined,
    classOrGroup: payload.classOrGroup?.trim()
      ? normalizeSingleLineInput(payload.classOrGroup)
      : undefined,
    title: normalizeSingleLineInput(payload.title),
    notes: payload.notes && payload.notes.length > 0 ? payload.notes : undefined,
    attachments,
    submittedAt: dto.submitted_at || new Date().toISOString(),
    status: normalizeSubmissionStatus(dto.status),
  };
}

async function submitMockSubmission(
  payload: CreateSubmissionPayload
): Promise<SubmissionReceipt> {
  await delay(650);

  if (payload.attachments.length === 0) {
    throw new AppApiError({
      code: 'VALIDATION_ERROR',
      status: 422,
      message: 'Minimal satu berkas lampiran wajib disertakan.',
      fieldErrors: {
        attachments: 'Pilih minimal satu berkas sebelum mengirim tugas.',
      },
      retryable: false,
    });
  }

  const existingReceipt = mockIdempotencyStore.get(payload.idempotencyKey);
  if (existingReceipt) {
    return existingReceipt;
  }

  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const randomCode = Math.floor(100000 + Math.random() * 900000);

  const mockResponse: SubmissionApiResponseDto = {
    submission_id: `SUB-${datePart}-${randomCode}`,
    task_id: payload.taskId,
    submitted_at: now.toISOString(),
    status: 'submitted',
    attachments: payload.attachments.map((file, idx) => ({
      id: `srv_att_${idx + 1}_${randomCode}`,
      original_name: file.originalName,
      mime_type: file.mimeType,
      size_bytes: file.sizeBytes,
    })),
  };

  const receipt = mapSubmissionResponseToReceipt(mockResponse, payload);
  mockIdempotencyStore.set(payload.idempotencyKey, receipt);
  return receipt;
}

export async function submitTaskSubmission(
  payload: CreateSubmissionPayload
): Promise<SubmissionReceipt> {
  if (ENV.useMockApi) {
    return submitMockSubmission(payload);
  }

  const formData = buildSubmissionFormData(payload);

  const response = await apiRequest<
    SubmissionApiResponseDto | { data?: SubmissionApiResponseDto }
  >('/api/submissions', {
    method: 'POST',
    headers: {
      'Idempotency-Key': payload.idempotencyKey,
    },
    body: formData,
    timeoutMs: ENV.uploadTimeoutMs,
  });

  const dto =
    response && typeof response === 'object' && 'data' in response && response.data
      ? response.data
      : (response as SubmissionApiResponseDto);

  return mapSubmissionResponseToReceipt(dto, payload);
}

export async function fetchSubmissionDetail(
  submissionId: string,
  signal?: AbortSignal
): Promise<SubmissionApiResponseDto> {
  if (ENV.useMockApi) {
    await delay(200);
    for (const receipt of mockIdempotencyStore.values()) {
      if (receipt.submissionId === submissionId) {
        return {
          submission_id: receipt.submissionId,
          task_id: receipt.taskId,
          submitted_at: receipt.submittedAt,
          status: receipt.status,
          attachments: receipt.attachments.map((item) => ({
            id: item.id,
            original_name: item.originalName,
            mime_type: item.mimeType,
            size_bytes: item.sizeBytes,
            file_url: item.fileUrl,
          })),
        };
      }
    }
    throw new AppApiError({
      code: 'NOT_FOUND',
      status: 404,
      message: 'Bukti pengumpulan tidak ditemukan.',
      retryable: false,
    });
  }

  return apiRequest<SubmissionApiResponseDto>(
    `/api/submissions/${encodeURIComponent(submissionId)}`,
    {
      method: 'GET',
      signal,
    }
  );
}

