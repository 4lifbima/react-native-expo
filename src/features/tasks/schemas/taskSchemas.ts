import { Task, TaskApiDto, TaskFieldConfig, TaskStatus } from '@/features/tasks/types/task.types';

const VALID_TASK_STATUSES: ReadonlySet<TaskStatus> = new Set([
  'active',
  'submitted',
  'late',
  'upcoming',
  'closed',
]);

const DEFAULT_FIELD_CONFIG: TaskFieldConfig = {
  requireEmail: true,
  showEmail: true,
  requireClassOrGroup: false,
  showClassOrGroup: true,
  participantIdentifierLabel: 'Nomor Peserta / NIM',
  participantIdentifierPlaceholder: 'Contoh: 202601045',
  classOrGroupLabel: 'Kelas / Kelompok',
  classOrGroupPlaceholder: 'Contoh: Kelas A / Kelompok 03',
};

const TASK_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * Validates route or deep link task ID parameters.
 */
export function parseTaskIdParam(rawId: string | string[] | undefined): string | null {
  const candidate = Array.isArray(rawId) ? rawId[0] : rawId;
  if (!candidate) {
    return null;
  }
  const trimmed = candidate.trim();
  if (!TASK_ID_PATTERN.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function normalizeTaskStatus(rawStatus: string): TaskStatus {
  const normalized = rawStatus.trim().toLowerCase() as TaskStatus;
  return VALID_TASK_STATUSES.has(normalized) ? normalized : 'active';
}

export function mapTaskDtoToTask(dto: TaskApiDto): Task {
  const instructions = Array.isArray(dto.instructions)
    ? dto.instructions.filter((step) => typeof step === 'string' && step.trim().length > 0)
    : typeof dto.instructions === 'string' && dto.instructions.trim().length > 0
      ? dto.instructions
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
      : [];

  const fc = dto.field_config;
  const fieldConfig: TaskFieldConfig = {
    requireEmail: fc?.require_email ?? DEFAULT_FIELD_CONFIG.requireEmail,
    showEmail: fc?.show_email ?? DEFAULT_FIELD_CONFIG.showEmail,
    requireClassOrGroup:
      fc?.require_class_or_group ?? DEFAULT_FIELD_CONFIG.requireClassOrGroup,
    showClassOrGroup: fc?.show_class_or_group ?? DEFAULT_FIELD_CONFIG.showClassOrGroup,
    participantIdentifierLabel:
      fc?.participant_identifier_label ?? DEFAULT_FIELD_CONFIG.participantIdentifierLabel,
    participantIdentifierPlaceholder:
      fc?.participant_identifier_placeholder ??
      DEFAULT_FIELD_CONFIG.participantIdentifierPlaceholder,
    classOrGroupLabel: fc?.class_or_group_label ?? DEFAULT_FIELD_CONFIG.classOrGroupLabel,
    classOrGroupPlaceholder:
      fc?.class_or_group_placeholder ?? DEFAULT_FIELD_CONFIG.classOrGroupPlaceholder,
  };

  return {
    id: dto.id,
    title: dto.title,
    programName: dto.program_name?.trim() || 'Program Pelatihan',
    description: dto.description,
    instructions,
    deadlineAt: dto.deadline_at,
    allowedMimeTypes:
      Array.isArray(dto.allowed_mime_types) && dto.allowed_mime_types.length > 0
        ? dto.allowed_mime_types
        : ['application/pdf'],
    maxFileSizeBytes:
      typeof dto.max_file_size_bytes === 'number' && dto.max_file_size_bytes > 0
        ? dto.max_file_size_bytes
        : 10 * 1024 * 1024,
    maxFiles: typeof dto.max_files === 'number' && dto.max_files > 0 ? dto.max_files : 1,
    status: normalizeTaskStatus(dto.status),
    fieldConfig,
  };
}

