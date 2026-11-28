import { IconName } from '@/constants/icons';
import { SelectedAttachment } from '@/features/submissions/types/submission.types';
import { formatFileSize } from '@/utils/format';

export interface FileConstraintRules {
  allowedMimeTypes: string[];
  maxFileSizeBytes: number;
  maxFiles: number;
}

export interface CandidateFileInput {
  uri: string;
  originalName: string;
  mimeType?: string;
  sizeBytes?: number;
  webFile?: File;
}

export interface RejectedFileItem {
  originalName: string;
  reason: string;
}

export interface FileValidationBatchResult {
  accepted: SelectedAttachment[];
  rejected: RejectedFileItem[];
}

interface MimeCatalogEntry {
  label: string;
  extensions: string[];
  icon: Extract<IconName, 'pdf' | 'image' | 'document'>;
}

const MIME_CATALOG: Record<string, MimeCatalogEntry> = {
  'application/pdf': {
    label: 'PDF',
    extensions: ['.pdf'],
    icon: 'pdf',
  },
  'application/msword': {
    label: 'DOC',
    extensions: ['.doc'],
    icon: 'document',
  },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
    label: 'DOCX',
    extensions: ['.docx'],
    icon: 'document',
  },
  'application/vnd.ms-powerpoint': {
    label: 'PPT',
    extensions: ['.ppt'],
    icon: 'document',
  },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': {
    label: 'PPTX',
    extensions: ['.pptx'],
    icon: 'document',
  },
  'application/vnd.ms-excel': {
    label: 'XLS',
    extensions: ['.xls'],
    icon: 'document',
  },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
    label: 'XLSX',
    extensions: ['.xlsx'],
    icon: 'document',
  },
  'text/plain': {
    label: 'TXT',
    extensions: ['.txt'],
    icon: 'document',
  },
  'application/zip': {
    label: 'ZIP',
    extensions: ['.zip'],
    icon: 'document',
  },
  'application/x-zip-compressed': {
    label: 'ZIP',
    extensions: ['.zip'],
    icon: 'document',
  },
  'image/jpeg': {
    label: 'JPG',
    extensions: ['.jpg', '.jpeg'],
    icon: 'image',
  },
  'image/png': {
    label: 'PNG',
    extensions: ['.png'],
    icon: 'image',
  },
  'image/webp': {
    label: 'WEBP',
    extensions: ['.webp'],
    icon: 'image',
  },
};

const EXTENSION_TO_MIME: Record<string, string> = Object.entries(MIME_CATALOG).reduce<
  Record<string, string>
>((acc, [mime, entry]) => {
  for (const ext of entry.extensions) {
    if (!acc[ext]) {
      acc[ext] = mime;
    }
  }
  return acc;
}, {});

export function extractFileExtension(fileName: string): string {
  const trimmed = fileName.trim().toLowerCase();
  const lastDot = trimmed.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === trimmed.length - 1) {
    return '';
  }
  return trimmed.slice(lastDot);
}

export function resolveMimeType(fileName: string, providedMimeType?: string): string {
  const normalizedProvided = providedMimeType?.trim().toLowerCase() ?? '';
  if (normalizedProvided && normalizedProvided !== 'application/octet-stream') {
    return normalizedProvided;
  }
  const extension = extractFileExtension(fileName);
  return EXTENSION_TO_MIME[extension] ?? normalizedProvided;
}

export function getFileIconName(
  mimeType: string,
  fileName: string
): Extract<IconName, 'pdf' | 'image' | 'document'> {
  const resolvedMime = resolveMimeType(fileName, mimeType);
  if (resolvedMime === 'application/pdf') {
    return 'pdf';
  }
  if (resolvedMime.startsWith('image/')) {
    return 'image';
  }
  return MIME_CATALOG[resolvedMime]?.icon ?? 'document';
}

export function formatAllowedFormatsLabel(allowedMimeTypes: string[]): string {
  if (allowedMimeTypes.includes('*/*')) {
    return 'Semua format dokumen';
  }

  const labels = new Set<string>();
  for (const rawMime of allowedMimeTypes) {
    const mime = rawMime.trim().toLowerCase();
    if (mime === 'image/*') {
      labels.add('JPG');
      labels.add('PNG');
      labels.add('WEBP');
      continue;
    }
    const catalogEntry = MIME_CATALOG[mime];
    if (catalogEntry) {
      labels.add(catalogEntry.label);
    } else if (mime.includes('/')) {
      const subtype = mime.split('/')[1]?.toUpperCase();
      if (subtype) {
        labels.add(subtype);
      }
    }
  }

  return Array.from(labels).join(', ') || 'Sesuai ketentuan tugas';
}

export function isMimeAndExtensionAllowed(
  fileName: string,
  providedMimeType: string | undefined,
  allowedMimeTypes: string[]
): boolean {
  if (allowedMimeTypes.length === 0 || allowedMimeTypes.includes('*/*')) {
    return true;
  }

  const normalizedAllowed = allowedMimeTypes.map((m) => m.trim().toLowerCase());
  const extension = extractFileExtension(fileName);
  const resolvedMime = resolveMimeType(fileName, providedMimeType);

  const mimeMatches = normalizedAllowed.some((allowed) => {
    if (allowed.endsWith('/*')) {
      const prefix = allowed.slice(0, -1);
      return resolvedMime.startsWith(prefix);
    }
    return resolvedMime === allowed;
  });

  if (!mimeMatches) {
    return false;
  }

  if (extension) {
    const allowedExtensions = new Set<string>();
    for (const allowed of normalizedAllowed) {
      if (allowed === 'image/*') {
        allowedExtensions.add('.jpg');
        allowedExtensions.add('.jpeg');
        allowedExtensions.add('.png');
        allowedExtensions.add('.webp');
        continue;
      }
      const entry = MIME_CATALOG[allowed];
      if (entry) {
        entry.extensions.forEach((ext) => allowedExtensions.add(ext));
      }
    }

    if (allowedExtensions.size > 0 && !allowedExtensions.has(extension)) {
      return false;
    }
  }

  return true;
}

function createAttachmentId(fileName: string, index: number): string {
  const random = Math.floor((1 + Math.random()) * 0x100000)
    .toString(16)
    .slice(1);
  return `att_${Date.now().toString(36)}_${index}_${fileName.length}_${random}`;
}

/**
 * Validates candidate files against task rules (MIME + extension, size, count, duplicates).
 * Client-side validation provides immediate UX feedback; backend remains the authoritative validator.
 */
export function validateCandidateFiles(
  candidates: CandidateFileInput[],
  existingAttachments: SelectedAttachment[],
  rules: FileConstraintRules
): FileValidationBatchResult {
  const accepted: SelectedAttachment[] = [];
  const rejected: RejectedFileItem[] = [];

  const remainingSlots = Math.max(0, rules.maxFiles - existingAttachments.length);
  const existingKeys = new Set(
    existingAttachments.map((file) => `${file.originalName.toLowerCase()}::${file.sizeBytes}`)
  );

  for (let index = 0; index < candidates.length; index += 1) {
    const candidate = candidates[index];
    const displayName = candidate.originalName.trim() || `Berkas ${index + 1}`;
    const resolvedMime = resolveMimeType(displayName, candidate.mimeType);
    const sizeBytes = candidate.sizeBytes;

    if (!isMimeAndExtensionAllowed(displayName, candidate.mimeType, rules.allowedMimeTypes)) {
      rejected.push({
        originalName: displayName,
        reason: `Format berkas tidak diizinkan. Gunakan format: ${formatAllowedFormatsLabel(rules.allowedMimeTypes)}.`,
      });
      continue;
    }

    if (typeof sizeBytes !== 'number' || !Number.isFinite(sizeBytes) || sizeBytes <= 0) {
      rejected.push({
        originalName: displayName,
        reason: 'Berkas kosong atau ukurannya tidak dapat dibaca.',
      });
      continue;
    }

    if (sizeBytes > rules.maxFileSizeBytes) {
      rejected.push({
        originalName: displayName,
        reason: `Ukuran berkas (${formatFileSize(sizeBytes)}) melebihi batas maksimum ${formatFileSize(rules.maxFileSizeBytes)}.`,
      });
      continue;
    }

    const dedupeKey = `${displayName.toLowerCase()}::${sizeBytes}`;
    if (existingKeys.has(dedupeKey)) {
      rejected.push({
        originalName: displayName,
        reason: 'Berkas yang sama sudah dilampirkan.',
      });
      continue;
    }

    if (accepted.length >= remainingSlots) {
      rejected.push({
        originalName: displayName,
        reason: `Jumlah lampiran melebihi batas maksimum (${rules.maxFiles} berkas).`,
      });
      continue;
    }

    existingKeys.add(dedupeKey);
    accepted.push({
      id: createAttachmentId(displayName, index),
      uri: candidate.uri,
      originalName: displayName,
      mimeType: resolvedMime || 'application/octet-stream',
      sizeBytes,
      webFile: candidate.webFile,
    });
  }

  return { accepted, rejected };
}

