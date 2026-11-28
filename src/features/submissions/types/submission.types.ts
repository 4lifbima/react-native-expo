export type SubmissionStatus = 'submitted' | 'late' | 'pending';

export interface SelectedAttachment {
  id: string;
  uri: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  /** Present on Web when selected through HTML input via expo-document-picker. */
  webFile?: File;
}

export interface UploadedAttachment {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  fileUrl?: string;
}

export interface SubmissionFormValues {
  participantName: string;
  participantIdentifier: string;
  email: string;
  classOrGroup: string;
  title: string;
  notes: string;
  declarationAccepted: boolean;
}

export interface SubmissionDraft {
  taskId: string;
  values: SubmissionFormValues;
  attachments: SelectedAttachment[];
  idempotencyKey: string;
  updatedAt: string;
}

export interface SubmissionReceipt {
  submissionId: string;
  taskId: string;
  taskTitle: string;
  participantName: string;
  participantIdentifier: string;
  email?: string;
  classOrGroup?: string;
  title: string;
  notes?: string;
  attachments: UploadedAttachment[];
  submittedAt: string;
  status: SubmissionStatus;
}

export interface CreateSubmissionPayload {
  taskId: string;
  taskTitle: string;
  participantName: string;
  participantIdentifier: string;
  email?: string;
  classOrGroup?: string;
  title: string;
  notes?: string;
  attachments: SelectedAttachment[];
  idempotencyKey: string;
}

export interface SubmissionApiResponseDto {
  submission_id: string;
  task_id?: string;
  submitted_at: string;
  status: string;
  attachments?: {
    id: string;
    original_name: string;
    mime_type: string;
    size_bytes: number;
    file_url?: string;
  }[];
}

