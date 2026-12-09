import type { ApiResponse } from "~/types";

/**
 * Password reset ("نسيت كلمة المرور؟"): email-based, three public calls
 * (backend QA reply §3, 2026-12-07):
 *
 *   1. POST user/auth/forget-password { email }
 *        → always 200 with a generic message, registered or not (no user
 *          enumeration). `data.otp` exists only on local/testing backends and
 *          is never read here.
 *   2. POST user/auth/verify-code { email, pin_code }
 *        → 200 { success: true } opens a 15-minute reset window;
 *          200 { success: false } for a wrong / expired / used code.
 *   3. POST user/auth/new-password { email, new_password, new_password_confirmation }
 *        → 200 { success: true }; 200 { success: false } once the window is gone;
 *          422 `errors.new_password` for policy failures.
 *
 * Limits: 3/min + 10/hour per email to request, 5/min + 20/hour to verify →
 * 429 with `Retry-After` (callers show `rateLimitMessage`).
 */

/** A 200 `{ success: false }` answer: the code is wrong, expired or already used. */
export class ResetCodeInvalidError extends Error {
  constructor(message?: string | null) {
    super(message || "invalid_code");
  }
}

/**
 * The API plugin rejects every 200 `{ success: false }` with an
 * `ApiFailureError`; for the code / new-password calls that always means the
 * code is wrong, expired or used, so re-throw it as `ResetCodeInvalidError`.
 */
async function asResetError<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (err) {
    if (isApiFailure(err)) throw new ResetCodeInvalidError(err.message);
    throw err;
  }
}

export function usePasswordReset() {
  const api = useApi();

  /** Returns the server's generic "if the email is registered…" message. */
  async function requestCode(email: string): Promise<string | null> {
    const res = await api<ApiResponse<unknown>>("user/auth/forget-password", {
      method: "POST",
      body: { email },
    });
    return res.message ?? null;
  }

  async function verifyCode(email: string, code: string): Promise<void> {
    await asResetError(() =>
      api<ApiResponse<unknown>>("user/auth/verify-code", {
        method: "POST",
        body: { email, pin_code: code },
      })
    );
  }

  async function resetPassword(payload: { email: string; password: string; passwordConfirmation: string }): Promise<void> {
    await asResetError(() =>
      api<ApiResponse<unknown>>("user/auth/new-password", {
        method: "POST",
        body: {
          email: payload.email,
          new_password: payload.password,
          new_password_confirmation: payload.passwordConfirmation,
        },
      })
    );
  }

  return { requestCode, verifyCode, resetPassword };
}
