import type { H3Event } from "h3";

/**
 * Server-side session cookies.
 *
 * - `tour_auth_token` — the API bearer token. HttpOnly, so page JavaScript (and
 *   any XSS) can never read it. Only Nitro reads it: the SSR render and the
 *   `/api/backend/**` proxy attach it as `Authorization: Bearer …`.
 * - `auth_session` — a non-secret "1" flag that client code CAN read, so the UI
 *   knows it is signed in and routes API calls through the proxy.
 *
 * Both are written and cleared together, only from here.
 *
 * The token cookie is namespaced (`tour_`) because cookies are shared across
 * ports on one host: as the generic `auth_token`, our HttpOnly cookie shadowed
 * other local apps' JS-written `auth_token` (browsers refuse to let JS
 * overwrite an HttpOnly cookie), breaking their login on localhost.
 */
export const TOKEN_COOKIE = "tour_auth_token";
/** Pre-rename name; migrated by server/middleware/session.ts. */
export const LEGACY_TOKEN_COOKIE = "auth_token";
export const SESSION_FLAG_COOKIE = "auth_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days, as before

/** True on plain local hosts (dev / local preview). */
export function isLocalHost(event: H3Event) {
  const url = getRequestURL(event, { xForwardedProto: true });
  return ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

/** Secure everywhere except plain-http localhost (dev / local preview). */
function isSecure(event: H3Event) {
  const url = getRequestURL(event, { xForwardedProto: true });
  if (url.protocol === "https:") return true;
  return !isLocalHost(event);
}

export function setAuthSession(event: H3Event, token: string) {
  const secure = isSecure(event);
  setCookie(event, TOKEN_COOKIE, token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: MAX_AGE });
  setCookie(event, SESSION_FLAG_COOKIE, "1", { httpOnly: false, secure, sameSite: "lax", path: "/", maxAge: MAX_AGE });
}

export function clearAuthSession(event: H3Event) {
  deleteCookie(event, TOKEN_COOKIE, { path: "/" });
  deleteCookie(event, SESSION_FLAG_COOKIE, { path: "/" });
}

export function getAuthToken(event: H3Event): string | null {
  return getCookie(event, TOKEN_COOKIE) || null;
}

/** Backend base URL, without a trailing slash. */
export function apiBase(event: H3Event): string {
  return String(useRuntimeConfig(event).public.apiBaseURL || "").replace(/\/+$/, "");
}

/**
 * Refuse cross-site state-changing requests (CSRF). Browsers send
 * `Sec-Fetch-Site`; fall back to comparing `Origin` with our own host.
 */
export function assertSameOrigin(event: H3Event) {
  const site = getRequestHeader(event, "sec-fetch-site");
  if (site) {
    if (site === "same-origin" || site === "none") return;
    throw createError({ statusCode: 403, statusMessage: "Cross-site request refused" });
  }
  const origin = getRequestHeader(event, "origin");
  if (!origin) return; // non-browser client; no ambient cookie risk from a page
  const host = getRequestURL(event, { xForwardedHost: true }).host;
  if (new URL(origin).host !== host) {
    throw createError({ statusCode: 403, statusMessage: "Cross-site request refused" });
  }
}
