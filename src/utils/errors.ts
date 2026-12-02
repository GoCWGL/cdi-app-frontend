/** Field-level validation errors keyed by field name (from 400/422 responses). */
export type FieldErrors = Record<string, string[]>;

/**
 * The single error type features see. lib/api/client.ts converts every
 * failed response into an ApiError, so features never parse raw error JSON.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: FieldErrors;

  constructor(params: { status: number; code: string; message: string; fieldErrors?: FieldErrors }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors ?? {};
  }

  get isValidation(): boolean {
    return this.status === 400 || this.status === 422;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** A message that is safe to show to users. */
export function friendlyErrorMessage(error: unknown): string {
  if (!isApiError(error)) return "Something went wrong. Please try again.";
  if (error.isValidation) return "Please check the highlighted fields.";
  if (error.isUnauthorized) return "Your session has expired. Please sign in again.";
  if (error.isForbidden) return "You don’t have access to this.";
  if (error.isNotFound) return "We couldn’t find what you were looking for.";
  return "Something went wrong on our side. Please try again.";
}
