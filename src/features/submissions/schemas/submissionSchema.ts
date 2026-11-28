import { z } from 'zod';

import {
  SelectedAttachment,
  SubmissionFormValues,
} from '@/features/submissions/types/submission.types';
import { TaskFieldConfig } from '@/features/tasks/types/task.types';

export const SUBMISSION_LIMITS = {
  minNameLength: 2,
  maxNameLength: 100,
  minIdentifierLength: 2,
  maxIdentifierLength: 50,
  maxClassLength: 60,
  minTitleLength: 3,
  maxTitleLength: 140,
  maxNotesLength: 1000,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const IDENTIFIER_PATTERN = /^[a-zA-Z0-9._/\-\s]+$/;

export const DEFAULT_SUBMISSION_VALUES: SubmissionFormValues = {
  participantName: '',
  participantIdentifier: '',
  email: '',
  classOrGroup: '',
  title: '',
  notes: '',
  declarationAccepted: false,
};

/**
 * Builds a Zod schema configured to match the task's required/optional fields.
 * Note: `notes` is validated for max length without silently modifying user text.
 */
export function createSubmissionFormSchema(fieldConfig: TaskFieldConfig) {
  return z
    .object({
      participantName: z.string(),
      participantIdentifier: z.string(),
      email: z.string(),
      classOrGroup: z.string(),
      title: z.string(),
      notes: z.string(),
      declarationAccepted: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const trimmedName = values.participantName.trim();
      if (trimmedName.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['participantName'],
          message: 'Nama lengkap wajib diisi.',
        });
      } else if (trimmedName.length < SUBMISSION_LIMITS.minNameLength) {
        ctx.addIssue({
          code: 'custom',
          path: ['participantName'],
          message: `Nama lengkap minimal ${SUBMISSION_LIMITS.minNameLength} karakter.`,
        });
      } else if (trimmedName.length > SUBMISSION_LIMITS.maxNameLength) {
        ctx.addIssue({
          code: 'custom',
          path: ['participantName'],
          message: `Nama lengkap maksimal ${SUBMISSION_LIMITS.maxNameLength} karakter.`,
        });
      }

      const trimmedIdentifier = values.participantIdentifier.trim();
      if (trimmedIdentifier.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['participantIdentifier'],
          message: `${fieldConfig.participantIdentifierLabel} wajib diisi.`,
        });
      } else if (trimmedIdentifier.length < SUBMISSION_LIMITS.minIdentifierLength) {
        ctx.addIssue({
          code: 'custom',
          path: ['participantIdentifier'],
          message: `${fieldConfig.participantIdentifierLabel} minimal ${SUBMISSION_LIMITS.minIdentifierLength} karakter.`,
        });
      } else if (trimmedIdentifier.length > SUBMISSION_LIMITS.maxIdentifierLength) {
        ctx.addIssue({
          code: 'custom',
          path: ['participantIdentifier'],
          message: `${fieldConfig.participantIdentifierLabel} maksimal ${SUBMISSION_LIMITS.maxIdentifierLength} karakter.`,
        });
      } else if (!IDENTIFIER_PATTERN.test(trimmedIdentifier)) {
        ctx.addIssue({
          code: 'custom',
          path: ['participantIdentifier'],
          message: `${fieldConfig.participantIdentifierLabel} hanya boleh berisi huruf, angka, spasi, titik, garis miring, atau tanda hubung.`,
        });
      }

      if (fieldConfig.showEmail) {
        const trimmedEmail = values.email.trim();
        if (fieldConfig.requireEmail && trimmedEmail.length === 0) {
          ctx.addIssue({
            code: 'custom',
            path: ['email'],
            message: 'Alamat email wajib diisi.',
          });
        } else if (trimmedEmail.length > 0 && !EMAIL_PATTERN.test(trimmedEmail)) {
          ctx.addIssue({
            code: 'custom',
            path: ['email'],
            message: 'Format email tidak valid. Contoh: nama@email.com.',
          });
        }
      }

      if (fieldConfig.showClassOrGroup) {
        const trimmedClass = values.classOrGroup.trim();
        if (fieldConfig.requireClassOrGroup && trimmedClass.length === 0) {
          ctx.addIssue({
            code: 'custom',
            path: ['classOrGroup'],
            message: `${fieldConfig.classOrGroupLabel} wajib diisi.`,
          });
        } else if (trimmedClass.length > SUBMISSION_LIMITS.maxClassLength) {
          ctx.addIssue({
            code: 'custom',
            path: ['classOrGroup'],
            message: `${fieldConfig.classOrGroupLabel} maksimal ${SUBMISSION_LIMITS.maxClassLength} karakter.`,
          });
        }
      }

      const trimmedTitle = values.title.trim();
      if (trimmedTitle.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['title'],
          message: 'Judul pengumpulan wajib diisi.',
        });
      } else if (trimmedTitle.length < SUBMISSION_LIMITS.minTitleLength) {
        ctx.addIssue({
          code: 'custom',
          path: ['title'],
          message: `Judul pengumpulan minimal ${SUBMISSION_LIMITS.minTitleLength} karakter.`,
        });
      } else if (trimmedTitle.length > SUBMISSION_LIMITS.maxTitleLength) {
        ctx.addIssue({
          code: 'custom',
          path: ['title'],
          message: `Judul pengumpulan maksimal ${SUBMISSION_LIMITS.maxTitleLength} karakter.`,
        });
      }

      if (values.notes.length > SUBMISSION_LIMITS.maxNotesLength) {
        ctx.addIssue({
          code: 'custom',
          path: ['notes'],
          message: `Catatan maksimal ${SUBMISSION_LIMITS.maxNotesLength} karakter.`,
        });
      }

      if (!values.declarationAccepted) {
        ctx.addIssue({
          code: 'custom',
          path: ['declarationAccepted'],
          message: 'Anda wajib menyetujui pernyataan kebenaran data dan berkas.',
        });
      }
    });
}

export function hasNonEmptySubmissionInput(
  values: SubmissionFormValues,
  attachments: SelectedAttachment[]
): boolean {
  return (
    values.participantName.trim().length > 0 ||
    values.participantIdentifier.trim().length > 0 ||
    values.email.trim().length > 0 ||
    values.classOrGroup.trim().length > 0 ||
    values.title.trim().length > 0 ||
    values.notes.length > 0 ||
    values.declarationAccepted ||
    attachments.length > 0
  );
}

