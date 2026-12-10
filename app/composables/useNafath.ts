import type { ApiResponse, User } from "~/types";

/**
 * Sign in with Nafath (OIDC), backend reply 2026-12-09 §5.2:
 *
 *   POST user/auth/nafath/web/session            → { url, session_id, expires_in }
 *        open `url`; Nafath sends the user back to the callback page with
 *        `?code=` (or `?error=nafath_failed`)
 *   POST user/auth/nafath/web/complete { session_id, code }
 *        → { is_new, user { id, name, email, phone, national_id_number, token } }
 *
 * The callback page is `/auth/nafath/callback`. The backend redirects to the
 * URL registered on its side, so that URL must be sent to them and added
 * (today it is riadiat.sa's own callback).
 *
 * `session_id` and the page to land on afterwards are kept in sessionStorage
 * between leaving for Nafath and coming back (same tab).
 */
interface NafathSession {
  url: string;
  session_id: string;
  expires_in?: number;
}

interface NafathComplete {
  is_new: boolean;
  user: (User & { token?: string; national_id_number?: string | null }) | null;
}

interface Pending {
  sessionId: string;
  redirect: string;
  /** `Date.now()` when the session expires. */
  expiresAt: number;
}

const KEY = "nafath_session";

function readPending(): Pending | null {
  if (!import.meta.client) return null;
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Pending | null;
    if (v?.sessionId && Date.now() < v.expiresAt) return v;
  } catch {
    // Corrupt entry: treated as missing.
  }
  sessionStorage.removeItem(KEY);
  return null;
}

export function useNafath() {
  const api = useApi();
  const { startSession } = useAuth();

  /** Start a Nafath session and leave for Nafath. `redirect` is where to land after. */
  async function start(redirect: string) {
    const res = await api<ApiResponse<NafathSession>>("user/auth/nafath/web/session", { method: "POST" });
    const data = res.data;
    if (!data?.url || !data.session_id) throw new Error("nafath_session");
    const pending: Pending = {
      sessionId: data.session_id,
      redirect,
      expiresAt: Date.now() + (data.expires_in || 600) * 1000,
    };
    sessionStorage.setItem(KEY, JSON.stringify(pending));
    window.location.href = data.url;
  }

  /**
   * Finish on the callback page. Resolves with the page to go to, or throws
   * `Error("nafath_failed" | "nafath_expired" | "nafath_token")`.
   */
  async function complete(code: string): Promise<{ redirect: string; isNew: boolean }> {
    const pending = readPending();
    if (!pending) throw new Error("nafath_expired");
    try {
      const res = await api<ApiResponse<NafathComplete>>("user/auth/nafath/web/complete", {
        method: "POST",
        body: { session_id: pending.sessionId, code },
      });
      const token = res.data?.user?.token;
      if (!token) throw new Error("nafath_token");
      const { token: _t, ...user } = res.data!.user!;
      await startSession(token, user as User);
      return { redirect: pending.redirect, isNew: !!res.data?.is_new };
    } finally {
      sessionStorage.removeItem(KEY);
    }
  }

  function forget() {
    if (import.meta.client) sessionStorage.removeItem(KEY);
  }

  return { start, complete, forget };
}
