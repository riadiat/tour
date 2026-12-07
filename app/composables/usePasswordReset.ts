/**
 * Password reset ("نسيت كلمة المرور؟") — request a code, verify it, set a new
 * password.
 *
 * BACKEND DEPENDENCY: no password-reset endpoint exists in the Postman
 * collections or in the backend's reply (`tours-website-frontend.md`), so
 * `available` is `false` and the page renders a "coming soon" state with its
 * submit disabled. No URL or payload is guessed here.
 *
 * When the backend ships it, implement the three calls below on top of
 * `useApi()` and flip `available` to `true`; the page needs no other change.
 * PROPOSED contract (a request to the backend, NOT a confirmed API — adjust the
 * calls to whatever the backend actually ships):
 *
 *   1. POST user/auth/forgot-password        { email }
 *        → 200 (always, even for an unknown email — no user enumeration)
 *   2. POST user/auth/forgot-password/verify { email, pin_code }
 *        → 200 { data: { reset_token } }
 *        → 422 data.reason = "invalid_code" | "code_expired"
 *   3. POST user/auth/reset-password         { email, reset_token, password, password_confirmation }
 *        → 200; 422 `errors.password` for policy failures
 *   + resend: reuse step 1.
 */
export class PasswordResetUnavailableError extends Error {
  constructor() {
    super("password_reset_unavailable");
  }
}

export function usePasswordReset() {
  const available = false;

  async function requestCode(_email: string): Promise<void> {
    throw new PasswordResetUnavailableError();
  }

  async function verifyCode(_email: string, _code: string): Promise<string> {
    throw new PasswordResetUnavailableError();
  }

  async function resetPassword(_payload: {
    email: string;
    resetToken: string;
    password: string;
    passwordConfirmation: string;
  }): Promise<void> {
    throw new PasswordResetUnavailableError();
  }

  return { available, requestCode, verifyCode, resetPassword };
}
