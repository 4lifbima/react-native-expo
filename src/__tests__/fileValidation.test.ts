import { describe, expect, it } from 'vitest';

import { SelectedAttachment } from '@/features/submissions/types/submission.types';
import {
  FileConstraintRules,
  formatAllowedFormatsLabel,
  getFileIconName,
  isMimeAndExtensionAllowed,
  validateCandidateFiles,
} from '@/lib/file-validation';
import { formatFileSize } from '@/utils/format';

const STANDARD_RULES: FileConstraintRules = {
  allowedMimeTypes: [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/png',
    'image/jpeg',
  ],
  maxFileSizeBytes: 5 * 1024 * 1024,
  maxFiles: 2,
};

describe('file validation rules', () => {
  it('accepts valid files matching allowed MIME types and size limits', () => {
    const result = validateCandidateFiles(
      [
        {
          uri: 'file:///laporan.pdf',
          originalName: 'laporan.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 2 * 1024 * 1024,
        },
        {
          uri: 'file:///diagram.png',
          originalName: 'diagram.png',
          mimeType: 'image/png',
          sizeBytes: 512 * 1024,
        },
      ],
      [],
      STANDARD_RULES
    );

    expect(result.accepted).toHaveLength(2);
    expect(result.rejected).toHaveLength(0);
    expect(result.accepted[0]?.originalName).toBe('laporan.pdf');
    expect(result.accepted[1]?.mimeType).toBe('image/png');
  });

  it('rejects disallowed MIME types and mismatched executable extensions', () => {
    expect(
      isMimeAndExtensionAllowed('script.exe', 'application/x-msdownload', STANDARD_RULES.allowedMimeTypes)
    ).toBe(false);

    // Extension mismatch even when MIME claims PDF
    expect(
      isMimeAndExtensionAllowed('malware.exe', 'application/pdf', STANDARD_RULES.allowedMimeTypes)
    ).toBe(false);

    const result = validateCandidateFiles(
      [
        {
          uri: 'file:///arsip.zip',
          originalName: 'arsip.zip',
          mimeType: 'application/zip',
          sizeBytes: 1024,
        },
      ],
      [],
      STANDARD_RULES
    );

    expect(result.accepted).toHaveLength(0);
    expect(result.rejected).toHaveLength(1);
    expect(result.rejected[0]?.reason).toContain('Format berkas tidak diizinkan');
  });

  it('rejects files exceeding max size or having zero/missing size', () => {
    const result = validateCandidateFiles(
      [
        {
          uri: 'file:///besar.pdf',
          originalName: 'besar.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 6 * 1024 * 1024,
        },
        {
          uri: 'file:///kosong.pdf',
          originalName: 'kosong.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 0,
        },
      ],
      [],
      STANDARD_RULES
    );

    expect(result.accepted).toHaveLength(0);
    expect(result.rejected).toHaveLength(2);
    expect(result.rejected[0]?.reason).toContain('melebihi batas maksimum');
    expect(result.rejected[1]?.reason).toContain('Berkas kosong');
  });

  it('enforces max file count and rejects duplicate attachments', () => {
    const existing: SelectedAttachment[] = [
      {
        id: 'att_existing',
        uri: 'file:///pertama.pdf',
        originalName: 'pertama.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 2048,
      },
    ];

    const result = validateCandidateFiles(
      [
        {
          uri: 'file:///pertama-dup.pdf',
          originalName: 'pertama.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 2048,
        },
        {
          uri: 'file:///kedua.pdf',
          originalName: 'kedua.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 4096,
        },
        {
          uri: 'file:///ketiga.pdf',
          originalName: 'ketiga.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 4096,
        },
      ],
      existing,
      STANDARD_RULES
    );

    expect(result.accepted).toHaveLength(1);
    expect(result.accepted[0]?.originalName).toBe('kedua.pdf');
    expect(result.rejected).toHaveLength(2);
    expect(result.rejected[0]?.reason).toContain('sudah dilampirkan');
    expect(result.rejected[1]?.reason).toContain('melebihi batas maksimum');
  });

  it('maps fixed file icons and formats labels and file sizes cleanly', () => {
    expect(getFileIconName('application/pdf', 'a.pdf')).toBe('pdf');
    expect(getFileIconName('image/jpeg', 'photo.jpg')).toBe('image');
    expect(getFileIconName('application/octet-stream', 'unknown.bin')).toBe('document');

    expect(formatAllowedFormatsLabel(STANDARD_RULES.allowedMimeTypes)).toBe(
      'PDF, DOCX, PNG, JPG'
    );
    expect(formatFileSize(500)).toBe('500 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(10 * 1024 * 1024)).toBe('10 MB');
  });
});

