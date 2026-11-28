import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildSubmissionFormData } from '@/features/submissions/api/submissionsApi';
import { mapTaskDtoToTask, parseTaskIdParam } from '@/features/tasks/schemas/taskSchemas';
import { apiRequest } from '@/lib/api-client';
import { formatDateTimeId } from '@/lib/date-utils';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { AppApiError } from '@/types/api.types';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe('apiRequest client', () => {
  it('never sets manual Content-Type boundary for multipart FormData uploads', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ submission_id: 'SUB-123', status: 'submitted' }), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      })
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const formData = new FormData();
    formData.append('task_id', 'task-1');

    const response = await apiRequest<{ submission_id: string }>(
      '/api/submissions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
          'Idempotency-Key': 'sub_task-1_abc',
        },
        body: formData,
      },
      'https://api.example.com'
    );

    expect(response.submission_id).toBe('SUB-123');
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers['Content-Type']).toBeUndefined();
    expect(headers['Idempotency-Key']).toBe('sub_task-1_abc');
  });

  it('normalizes 422 backend validation errors with per-field messages', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          message: 'Validasi gagal',
          errors: {
            email: ['Email sudah terdaftar'],
            attachments: 'Format berkas ditolak oleh server',
          },
        }),
        {
          status: 422,
          headers: { 'content-type': 'application/json' },
        }
      )
    ) as typeof fetch;

    await expect(
      apiRequest('/api/submissions', { method: 'POST' }, 'https://api.example.com')
    ).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      status: 422,
      retryable: false,
      fieldErrors: {
        email: 'Email sudah terdaftar',
        attachments: 'Format berkas ditolak oleh server',
      },
    });
  });

  it('maps 500 errors cleanly without exposing internal stack traces', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ stack: 'Error at /srv/secret.js:99' }), {
        status: 500,
        headers: { 'content-type': 'application/json' },
      })
    ) as typeof fetch;

    try {
      await apiRequest('/api/tasks/active', { method: 'GET' }, 'https://api.example.com');
      expect.fail('Expected apiRequest to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(AppApiError);
      const apiError = error as AppApiError;
      expect(apiError.code).toBe('SERVER_ERROR');
      expect(apiError.retryable).toBe(true);
      expect(apiError.message).not.toContain('/srv/secret.js');
    }
  });

  it('maps aborted requests to retryable TIMEOUT error', async () => {
    const abortError = new Error('The operation was aborted');
    abortError.name = 'AbortError';
    globalThis.fetch = vi.fn().mockRejectedValue(abortError) as typeof fetch;

    await expect(
      apiRequest('/api/submissions', { method: 'POST', timeoutMs: 50 }, 'https://api.example.com')
    ).rejects.toMatchObject({
      code: 'TIMEOUT',
      retryable: true,
    });
  });
});

describe('buildSubmissionFormData & domain helpers', () => {
  it('builds multipart FormData normalizing single-line fields while preserving notes verbatim', () => {
    const notesText = '  Baris 1\nBaris 2  ';
    const formData = buildSubmissionFormData({
      taskId: 'tugas-01',
      taskTitle: 'Tugas 01',
      participantName: '  Nadia   Kusuma  ',
      participantIdentifier: '  KPL-01 ',
      email: ' nadia@example.com ',
      classOrGroup: '  Kelas   A ',
      title: '  Judul   Tugas  ',
      notes: notesText,
      idempotencyKey: 'key_1',
      attachments: [
        {
          id: 'a1',
          uri: 'file:///laporan.pdf',
          originalName: 'laporan.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 1024,
        },
      ],
    });

    expect(formData.get('task_id')).toBe('tugas-01');
    expect(formData.get('participant_name')).toBe('Nadia Kusuma');
    expect(formData.get('participant_identifier')).toBe('KPL-01');
    expect(formData.get('email')).toBe('nadia@example.com');
    expect(formData.get('class_or_group')).toBe('Kelas A');
    expect(formData.get('title')).toBe('Judul Tugas');
    expect(formData.get('notes')).toBe(notesText);
    expect(formData.getAll('attachments[]')).toHaveLength(1);
  });

  it('validates task IDs against invalid characters and path traversal', () => {
    expect(parseTaskIdParam('tugas-studi-kasus-01')).toBe('tugas-studi-kasus-01');
    expect(parseTaskIdParam(['tugas_02'])).toBe('tugas_02');
    expect(parseTaskIdParam('../etc/passwd')).toBeNull();
    expect(parseTaskIdParam('')).toBeNull();
    expect(parseTaskIdParam(undefined)).toBeNull();
  });

  it('maps task API DTOs and formats dates and idempotency keys safely', () => {
    const task = mapTaskDtoToTask({
      id: 'tugas-1',
      title: 'Tugas Uji',
      description: 'Deskripsi singkat',
      instructions: 'Langkah 1\nLangkah 2',
      deadline_at: '2026-12-20T16:59:00.000Z',
      allowed_mime_types: ['application/pdf'],
      max_file_size_bytes: 2048,
      max_files: 2,
      status: 'unknown-status',
    });

    expect(task.status).toBe('active');
    expect(task.instructions).toEqual(['Langkah 1', 'Langkah 2']);

    expect(formatDateTimeId('invalid-date')).toBe('Tanggal tidak tersedia');
    expect(formatDateTimeId('2026-12-20T05:30:00.000Z')).toContain('2026');

    const key1 = generateIdempotencyKey('tugas-1');
    const key2 = generateIdempotencyKey('tugas-1');
    expect(key1).not.toBe(key2);
    expect(key1.startsWith('sub_tugas-1_')).toBe(true);
  });
});

