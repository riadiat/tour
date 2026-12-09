import { apiBase, assertSameOrigin, getAuthToken } from "../../utils/session";

/**
 * /api/backend/** — same-origin proxy to the Laravel API for SIGNED-IN browser
 * requests. The browser can't read the HttpOnly `tour_auth_token` cookie, so it
 * calls this route and Nitro attaches `Authorization: Bearer <token>`.
 *
 * Anonymous requests (catalog, login, sign-up…) do NOT come here: the API
 * plugin sends them straight to the API, so the backend's per-IP throttles keep
 * seeing the real client IP. The client IP is still forwarded below
 * (X-Forwarded-For); the backend only honours it if it trusts this server.
 *
 * Body bytes (JSON or multipart) are forwarded untouched; the response status,
 * body and the headers the app uses are passed back.
 */
const REQUEST_HEADERS = ["accept", "content-type", "locale", "lang", "x-localization", "accept-language"];
const RESPONSE_HEADERS = [
  "content-type",
  "content-disposition",
  "retry-after",
  "x-ratelimit-limit",
  "x-ratelimit-remaining",
];

export default defineEventHandler(async (event) => {
  const method = event.method.toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) assertSameOrigin(event);

  const base = apiBase(event);
  const path = String(event.context.params?.path ?? "");
  if (!base || !path) throw createError({ statusCode: 404 });

  const target = new URL(`${base}/${path}`);
  target.search = getRequestURL(event).search;
  // The path must stay under the configured API base (no `..` escapes).
  if (!target.href.startsWith(`${base}/`)) throw createError({ statusCode: 400 });

  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const value = getRequestHeader(event, name);
    if (value) headers.set(name, value);
  }
  const ip = getRequestIP(event, { xForwardedFor: true });
  if (ip) headers.set("x-forwarded-for", ip);
  const token = getAuthToken(event);
  if (token) headers.set("authorization", `Bearer ${token}`);

  const body = method === "GET" || method === "HEAD" ? undefined : await readRawBody(event, false);

  let res: Response;
  try {
    res = await fetch(target, { method, headers, body, redirect: "manual" });
  } catch {
    throw createError({ statusCode: 502, statusMessage: "API unreachable" });
  }

  setResponseStatus(event, res.status, res.statusText);
  for (const name of RESPONSE_HEADERS) {
    const value = res.headers.get(name);
    if (value) setResponseHeader(event, name, value);
  }
  setResponseHeader(event, "cache-control", "no-store");

  return new Uint8Array(await res.arrayBuffer());
});
