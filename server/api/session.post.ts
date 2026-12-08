import { apiBase, assertSameOrigin, setAuthSession } from "../utils/session";

/**
 * POST /api/session { token } — store a freshly issued API token as an HttpOnly
 * cookie. Called once, right after login / verify-code returns a token, so the
 * token never lands in `document.cookie` or any JS-readable storage.
 *
 * The token is checked against `GET user/me` first (so a cross-site page can't
 * plant its own session), and the account is returned to prime the UI.
 */
export default defineEventHandler(async (event) => {
  assertSameOrigin(event);
  if (!getRequestHeader(event, "content-type")?.includes("application/json")) {
    throw createError({ statusCode: 415, statusMessage: "JSON body required" });
  }
  const body = await readBody<{ token?: unknown }>(event);
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  if (!token || token.length > 4096) {
    throw createError({ statusCode: 422, statusMessage: "Invalid token" });
  }

  let user: unknown = null;
  try {
    const res = await $fetch<{ data?: unknown }>(`${apiBase(event)}/user/me`, {
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    });
    user = res?.data ?? null;
  } catch {
    throw createError({ statusCode: 401, statusMessage: "Token rejected by the API" });
  }

  setAuthSession(event, token);
  return { data: { user } };
});
