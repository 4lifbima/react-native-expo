export type ApiErrorCode =
  | 'OFFLINE'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'PAYLOAD_TOO_LARGE'
  | 'SERVER_ERROR'
  | 'FILE_UNAVAILABLE'
  | 'UNKNOWN_ERROR';

export type FieldValidationErrors = Record<string, string>;

export interface ApiErrorPayload {
  code?: string;
  message?: string;
  errors?: FieldValidationErrors | Record<string, string[]>;
}

export class AppApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;
  readonly fieldErrors?: FieldValidationErrors;
  readonly retryable: boolean;

  constructor(params: {
    code: ApiErrorCode;
    message: string;
    status?: number;
    fieldErrors?: FieldValidationErrors;
    retryable?: boolean;
  }) {
    super(params.message);
    this.name = 'AppApiError';
    this.code = params.code;
    this.status = params.status;
    this.fieldErrors = params.fieldErrors;
    this.retryable = params.retryable ?? false;
  }
}

export function isAppApiError(error: unknown): error is AppApiError {
  return error instanceof AppApiError;
}

