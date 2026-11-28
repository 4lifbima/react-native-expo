export type TaskStatus = 'active' | 'submitted' | 'late' | 'upcoming' | 'closed';

export interface TaskFieldConfig {
  requireEmail: boolean;
  showEmail: boolean;
  requireClassOrGroup: boolean;
  showClassOrGroup: boolean;
  participantIdentifierLabel: string;
  participantIdentifierPlaceholder: string;
  classOrGroupLabel: string;
  classOrGroupPlaceholder: string;
}

export interface Task {
  id: string;
  title: string;
  programName: string;
  description: string;
  instructions: string[];
  deadlineAt: string;
  allowedMimeTypes: string[];
  maxFileSizeBytes: number;
  maxFiles: number;
  status: TaskStatus;
  fieldConfig: TaskFieldConfig;
}

/**
 * Raw API response contract matching PRD Section 10 & 11.
 */
export interface TaskApiDto {
  id: string;
  title: string;
  program_name?: string;
  description: string;
  instructions: string[] | string;
  deadline_at: string;
  allowed_mime_types: string[];
  max_file_size_bytes: number;
  max_files: number;
  status: string;
  field_config?: {
    require_email?: boolean;
    show_email?: boolean;
    require_class_or_group?: boolean;
    show_class_or_group?: boolean;
    participant_identifier_label?: string;
    participant_identifier_placeholder?: string;
    class_or_group_label?: string;
    class_or_group_placeholder?: string;
  };
}

