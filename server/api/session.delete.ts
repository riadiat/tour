import { assertSameOrigin, clearAuthSession } from "../utils/session";

/**
 * DELETE /api/session — sign out: drop the HttpOnly token cookie and the flag.
 *
 * BACKEND DEPENDENCY: the API has no logout / token-revoke endpoint (checked:
 * `user/auth/logout`, `user/logout`, `logout`, `auth/logout` … all 404), so the
 * token itself stays valid on the server until it expires. When the backend
 * ships one, call it here with the token BEFORE clearing the cookies, e.g.
 *
 *   await $fetch(`${apiBase(event)}/user/auth/logout`, {
 *     method: "POST", headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
 *   }).catch(() => {});
 *
 * (See BACKEND_REQUESTS.md, "Logout".) Not faked here.
 */
export default defineEventHandler((event) => {
  assertSameOrigin(event);
  clearAuthSession(event);
  return { data: null };
});
