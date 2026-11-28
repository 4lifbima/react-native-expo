import { describe, expect, it } from 'vitest';

import {
  createSubmissionFormSchema,
  DEFAULT_SUBMISSION_VALUES,
  hasNonEmptySubmissionInput,
  SUBMISSION_LIMITS,
} from '@/features/submissions/schemas/submissionSchema';
import { TaskFieldConfig } from '@/features/tasks/types/task.types';

const REQUIRED_ALL_CONFIG: TaskFieldConfig = {
  requireEmail: true,
  showEmail: true,
  requireClassOrGroup: true,
  showClassOrGroup: true,
  participantIdentifierLabel: 'Nomor Peserta / NIM',
  participantIdentifierPlaceholder: 'Contoh: KPL-2026-042',
  classOrGroupLabel: 'Kelas / Kelompok',
  classOrGroupPlaceholder: 'Contoh: Kelas A',
};

const OPTIONAL_FIELDS_CONFIG: TaskFieldConfig = {
  ...REQUIRED_ALL_CONFIG,
  requireEmail: false,
  requireClassOrGroup: false,
};

describe('createSubmissionFormSchema', () => {
  it('rejects empty required fields and unchecked declaration', () => {
    const schema = createSubmissionFormSchema(REQUIRED_ALL_CONFIG);
    const result = schema.safeParse(DEFAULT_SUBMISSION_VALUES);

    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path[0]);
      expect(paths).toContain('participantName');
      expect(paths).toContain('participantIdentifier');
      expect(paths).toContain('email');
      expect(paths).toContain('classOrGroup');
      expect(paths).toContain('title');
      expect(paths).toContain('declarationAccepted');
    }
  });

  it('rejects malformed email even when email is optional', () => {
    const schema = createSubmissionFormSchema(OPTIONAL_FIELDS_CONFIG);
    const result = schema.safeParse({
      participantName: 'Nadia Kusuma',
      participantIdentifier: 'KPL-2026-042',
      email: 'bukan-email-valid',
      classOrGroup: '',
      title: 'Laporan Analisis Studi Kasus',
      notes: '',
      declarationAccepted: true,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['email']);
    }
  });

  it('allows blank email and classOrGroup when configured as optional', () => {
    const schema = createSubmissionFormSchema(OPTIONAL_FIELDS_CONFIG);
    const result = schema.safeParse({
      participantName: 'Nadia Kusuma',
      participantIdentifier: 'KPL-2026-042',
      email: '',
      classOrGroup: '',
      title: 'Laporan Analisis Studi Kasus',
      notes: '',
      declarationAccepted: true,
    });

    expect(result.success).toBe(true);
  });

  it('rejects notes exceeding max character limit and preserves valid notes verbatim', () => {
    const schema = createSubmissionFormSchema(REQUIRED_ALL_CONFIG);
    const tooLongNotes = 'a'.repeat(SUBMISSION_LIMITS.maxNotesLength + 1);

    const invalidResult = schema.safeParse({
      participantName: 'Nadia Kusuma',
      participantIdentifier: 'KPL-2026-042',
      email: 'nadia@example.com',
      classOrGroup: 'Kelas A',
      title: 'Laporan Studi Kasus 01',
      notes: tooLongNotes,
      declarationAccepted: true,
    });

    expect(invalidResult.success).toBe(false);
    if (!invalidResult.success) {
      expect(invalidResult.error.issues[0]?.path).toEqual(['notes']);
    }

    const originalNotes = '  Catatan baris 1\n\nBaris 2 dengan spasi  ';
    const validResult = schema.safeParse({
      participantName: 'Nadia Kusuma',
      participantIdentifier: 'KPL-2026-042',
      email: 'nadia@example.com',
      classOrGroup: 'Kelas A',
      title: 'Laporan Studi Kasus 01',
      notes: originalNotes,
      declarationAccepted: true,
    });

    expect(validResult.success).toBe(true);
    if (validResult.success) {
      expect(validResult.data.notes).toBe(originalNotes);
    }
  });

  it('detects empty vs non-empty submission inputs accurately', () => {
    expect(hasNonEmptySubmissionInput(DEFAULT_SUBMISSION_VALUES, [])).toBe(false);
    expect(
      hasNonEmptySubmissionInput(
        { ...DEFAULT_SUBMISSION_VALUES, participantName: 'Nadia' },
        []
      )
    ).toBe(true);
    expect(
      hasNonEmptySubmissionInput(DEFAULT_SUBMISSION_VALUES, [
        {
          id: 'att-1',
          uri: 'file:///doc.pdf',
          originalName: 'doc.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 1024,
        },
      ])
    ).toBe(true);
  });
});

