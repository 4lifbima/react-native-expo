import { assertSecureProductionUrl, ENV } from '@/config/env';
import { ApiErrorCode, ApiErrorPayload, AppApiError, FieldValidationErrors } from '@/types/api.types';

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: Record<string, unknown> | FormData;
  timeoutMs?: number;
  signal?: AbortSignal;
}

function normalizeFieldErrors(
  rawErrors: ApiErrorPayload['errors']
): FieldValidationErrors | undefined {
  if (!rawErrors || typeof rawErrors !== 'object') {
    return undefined;
  }

  const normalized: FieldValidationErrors = {};
  for (const [key, value] of Object.entries(rawErrors)) {
    if (typeof value === 'string' && value.trim().length > 0) {
      normalized[key] = value.trim();
    } else if (Array.isArray(value) && typeof value[0] === 'string' && value[0].trim().length > 0) {
      normalized[key] = value[0].trim();
    }
  }

  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

function mapHttpStatusToError(
  status: number,
  payload: ApiErrorPayload | null
): { code: ApiErrorCode; message: string; retryable: boolean } {
  const safeServerMessage =
    typeof payload?.message === 'string' &&
    payload.message.trim().length > 0 &&
    payload.message.length <= 240
      ? payload.message.trim()
      : null;

  if (status === 400 || status === 422) {
    return {
      code: 'VALIDATION_ERROR',
      message: safeServerMessage ?? 'Data yang dikirim belum sesuai ketentuan. Periksa kembali isian Anda.',
      retryable: false,
    };
  }
  if (status === 401) {
    return {
      code: 'UNAUTHORIZED',
      message: safeServerMessage ?? 'Sesi akses tidak valid. Silakan muat ulang aplikasi.',
      retryable: false,
    };
  }
  if (status === 403) {
    return {
      code: 'FORBIDDEN',
      message: safeServerMessage ?? 'Anda tidak memiliki izin untuk mengakses data ini.',
      retryable: false,
    };
  }
  if (status === 404) {
    return {
      code: 'NOT_FOUND',
      message: safeServerMessage ?? 'Data yang diminta tidak ditemukan.',
      retryable: false,
    };
  }
  if (status === 409) {
    return {
      code: 'CONFLICT',
      message: safeServerMessage ?? 'Pengumpulan serupa sudah tercatat sebelumnya.',
      retryable: false,
    };
  }
  if (status === 413) {
    return {
      code: 'PAYLOAD_TOO_LARGE',
      message: safeServerMessage ?? 'Ukuran berkas melebihi batas yang diterima server.',
      retryable: false,
    };
  }
  if (status === 408 || status === 504) {
    return {
      code: 'TIMEOUT',
      message: 'Permintaan melebihi batas waktu. Periksa koneksi Anda lalu coba kembali.',
      retryable: true,
    };
  }
  if (status >= 500) {
    return {
      code: 'SERVER_ERROR',
      message: 'Terjadi kendala pada server. Silakan coba beberapa saat lagi.',
      retryable: true,
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    message: safeServerMessage ?? 'Terjadi kesalahan saat memproses permintaan.',
    retryable: false,
  };
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function apiRequest<TResponse>(
  path: string,
  options: RequestOptions = {},
  baseUrlOverride?: string
): Promise<TResponse> {
  const baseUrl = (baseUrlOverride ?? ENV.apiBaseUrl).replace(/\/+$/, '');
  assertSecureProductionUrl(baseUrl);

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;
  const isMultipart = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const timeoutMs =
    options.timeoutMs ?? (isMultipart ? ENV.uploadTimeoutMs : ENV.apiTimeoutMs);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) {
      clearTimeout(timeoutId);
      throw new AppApiError({
        code: 'TIMEOUT',
        message: 'Permintaan dibatalkan sebelum selesai.',
        retryable: true,
      });
    }
    options.signal.addEventListener('abort', onExternalAbort);
  }

  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...options.headers,
    };

    // Never manually set Content-Type for multipart/form-data so runtime generates the boundary.
    let requestBody: BodyInit | undefined;
    if (isMultipart) {
      delete headers['Content-Type'];
      delete headers['content-type'];
      requestBody = options.body as FormData;
    } else if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      requestBody = JSON.stringify(options.body);
    }

    const response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body: requestBody,
      signal: controller.signal,
    });

    const parsedBody = await parseJsonSafely(response);

    if (!response.ok) {
      const errorPayload =
        parsedBody && typeof parsedBody === 'object' ? (parsedBody as ApiErrorPayload) : null;
      const mapped = mapHttpStatusToError(response.status, errorPayload);
      throw new AppApiError({
        code: mapped.code,
        message: mapped.message,
        status: response.status,
        fieldErrors: normalizeFieldErrors(errorPayload?.errors),
        retryable: mapped.retryable,
      });
    }

    return parsedBody as TResponse;
  } catch (error) {
    if (error instanceof AppApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new AppApiError({
        code: 'TIMEOUT',
        message: 'Koneksi terlalu lama merespons. Data Anda tetap tersimpan, silakan coba lagi.',
        retryable: true,
      });
    }

    throw new AppApiError({
      code: 'NETWORK_ERROR',
      message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba kembali.',
      retryable: true,
    });
  } finally {
    clearTimeout(timeoutId);
    if (options.signal) {
      options.signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

