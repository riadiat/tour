/**
 * An API answer that came back as HTTP 2xx with `success: false`.
 *
 * The backend often reports a failure in the body instead of the status code
 * (a wrong OTP, `resend-code` for an already-activated account, an expired
 * reset window…). The API plugin turns those answers into this error so no
 * caller can mistake them for success (app/plugins/api.ts → onResponse).
 *
 * It mirrors the fields of ofetch's `FetchError` that the app reads
 * (`status`, `statusCode`, `data`, `response`), so `parseAuthError()` and
 * `rateLimitMessage()` treat it like any other API error: `parseAuthError(e)
 * .message` is the backend's `message`, and `data.data.type` (e.g.
 * `account_already_verified`) is available on `failureType(e)`.
 */
export class ApiFailureError<T = unknown> extends Error {
  override readonly name = "ApiFailureError";
  readonly status: number;
  readonly statusCode: number;
  /** The full response body (`{ success: false, message, data, errors? }`). */
  readonly data: T;
  readonly response: Response;

  constructor(response: Response, body: T) {
    const message = (body as { message?: unknown })?.message;
    super(typeof message === "string" && message ? message : "api_failure");
    this.status = response.status;
    this.statusCode = response.status;
    this.data = body;
    this.response = response;
  }
}

/** True for a 2xx `{ success: false }` answer (see `ApiFailureError`). */
export function isApiFailure(err: unknown): err is ApiFailureError {
  return err instanceof ApiFailureError;
}

/** The backend's machine `data.type` of a `success: false` answer, if any. */
export function failureType(err: unknown): string | null {
  if (!isApiFailure(err)) return null;
  const type = (err.data as { data?: { type?: unknown } } | null)?.data?.type;
  return typeof type === "string" ? type : null;
}
