import { SESSION_FLAG_COOKIE, clearAuthSession, getAuthToken, setAuthSession } from "../utils/session";

/**
 * Upgrade sessions created before the token cookie became HttpOnly.
 *
 * Old builds wrote `auth_token` from JavaScript (readable, no flag cookie). When
 * such a cookie arrives without the `auth_session` flag, re-issue it from the
 * server as HttpOnly + set the flag, so existing users stay signed in. A stray
 * flag without a token is cleared.
 */
export default defineEventHandler((event) => {
  const token = getAuthToken(event);
  const flag = getCookie(event, SESSION_FLAG_COOKIE);
  if (token && !flag) setAuthSession(event, token);
  else if (!token && flag) clearAuthSession(event);
});
