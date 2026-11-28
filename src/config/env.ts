/**
 * Environment configuration.
 * API URLs and runtime settings are read exclusively from Expo public environment variables.
 * Never store secrets or credentials in client environment variables.
 */

const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_UPLOAD_TIMEOUT_MS = 90_000;

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function normalizeBaseUrl(raw: string | undefined): string {
  if (!raw) {
    return '';
  }
  return raw.trim().replace(/\/+$/, '');
}

const rawApiBaseUrl = normalizeBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL);
const explicitMockFlag = process.env.EXPO_PUBLIC_USE_MOCK_API;

/**
 * Uses mock adapter when explicitly enabled or when no API base URL is configured yet.
 * Production builds should always provide an HTTPS EXPO_PUBLIC_API_BASE_URL.
 */
const useMockApi =
  explicitMockFlag === 'true' || (explicitMockFlag !== 'false' && rawApiBaseUrl.length === 0);

export const ENV = {
  apiBaseUrl: rawApiBaseUrl,
  apiTimeoutMs: parsePositiveInt(process.env.EXPO_PUBLIC_API_TIMEOUT_MS, DEFAULT_TIMEOUT_MS),
  uploadTimeoutMs: parsePositiveInt(
    process.env.EXPO_PUBLIC_UPLOAD_TIMEOUT_MS,
    DEFAULT_UPLOAD_TIMEOUT_MS
  ),
  useMockApi,
  appName: 'Portal Tugas',
} as const;

export function assertSecureProductionUrl(url: string): void {
  const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
  if (!isDev && url.length > 0 && !url.startsWith('https://')) {
    throw new Error('Konfigurasi API produksi wajib menggunakan protokol HTTPS.');
  }
}

