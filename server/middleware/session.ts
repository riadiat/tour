import {
  LEGACY_TOKEN_COOKIE,
  SESSION_FLAG_COOKIE,
  TOKEN_COOKIE,
  clearAuthSession,
  getAuthToken,
  isLocalHost,
  setAuthSession,
} from "../utils/session";

/**
 * Upgrade older sessions so existing users stay signed in.
 *
 * 1. Cookie rename: the token used to live in `auth_token`; it is now
 *    `tour_auth_token`. A request carrying only the old cookie is re-issued
 *    under the new name and the old cookie is deleted. Skipped on localhost,
 *    where `auth_token` may belong to another local app sharing the host (cookies
 *    ignore ports) — we must not take or delete it there.
 * 2. Old builds wrote the token from JavaScript (readable, no flag cookie). When
 *    a token arrives without the `auth_session` flag, re-issue it from the
 *    server as HttpOnly + set the flag. A stray flag without a token is cleared.
 */
export default defineEventHandler((event) => {
  const token = getAuthToken(event);
  const flag = getCookie(event, SESSION_FLAG_COOKIE);

  if (!token && !isLocalHost(event)) {
    const legacy = getCookie(event, LEGACY_TOKEN_COOKIE);
    if (legacy) {
      deleteCookie(event, LEGACY_TOKEN_COOKIE, { path: "/" });
      setAuthSession(event, legacy);
      // Let the rest of this request (SSR render, proxy) read the new name.
      const cookies = { ...parseCookies(event), [TOKEN_COOKIE]: legacy };
      delete cookies[LEGACY_TOKEN_COOKIE];
      event.node.req.headers.cookie = Object.entries(cookies)
        .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
        .join("; ");
      return;
    }
  }

  if (token && !flag) setAuthSession(event, token);
  else if (!token && flag) clearAuthSession(event);
});
