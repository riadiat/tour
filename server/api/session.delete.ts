import { apiBase, assertSameOrigin, clearAuthSession, getAuthToken } from "../utils/session";

/**
 * DELETE /api/session — sign out.
 *
 * 1. `POST user/auth/logout` 🔒 with the token, which revokes THIS device's
 *    token on the backend and clears its push token (other devices stay
 *    signed in). `200` = signed out; `401` = the token was already invalid,
 *    which counts as signed out too (backend reply 2026-12-08 §1.2).
 * 2. Drop the HttpOnly token cookie and the flag — always, even if the
 *    backend call failed: the user asked to leave.
 */
export default defineEventHandler(async (event) => {
  assertSameOrigin(event);

  const token = getAuthToken(event);
  const base = apiBase(event);
  let revoked = false;
  if (token && base) {
    try {
      await $fetch(`${base}/user/auth/logout`, {
        method: "POST",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      revoked = true;
    } catch (err) {
      // 401: the token was already dead — same outcome. Anything else (network,
      // 5xx) can't be retried once the cookie is gone; the local session still ends.
      const e = err as { status?: number; statusCode?: number };
      revoked = (e?.status ?? e?.statusCode) === 401;
    }
  }

  clearAuthSession(event);
  return { data: { revoked } };
});
