import type { ApiResponse, User } from "~/types";
import { GUIDE_REGISTRATION_LOADED_KEY } from "./useGuideRegistration";

/**
 * Auth state as a composable (this project uses composables + useState instead
 * of Pinia).
 *
 * The API token lives ONLY in the HttpOnly `tour_auth_token` cookie, written by the
 * Nitro server (`server/api/session.*`). Page JavaScript never reads or stores
 * it. The client knows it is signed in from the non-secret `auth_session` flag
 * cookie, mirrored into `useState` so SSR and the first client paint agree.
 *
 * The user object is NOT persisted: after a reload only the session survives,
 * so anything that needs the account (e.g. its `type` for role-gated routes)
 * calls `fetchUser()`, which loads `GET user/me` once and caches it in state.
 */
export function useAuth() {
  const signedIn = useState<boolean>("auth.signedIn", () => {
    if (import.meta.server) {
      // Server: the real token cookie is readable here (HttpOnly hides it from
      // JS, not from the server). The flag may still be missing on the very
      // first request after an upgrade — server/middleware/session.ts adds it.
      return !!(
        useCookie<string | null>("tour_auth_token", { readonly: true }).value ||
        useCookie<string | null>("auth_session", { readonly: true }).value
      );
    }
    return !!useCookie<string | null>("auth_session", { readonly: true }).value;
  });

  const user = useState<User | null>("auth.user", () => null);

  const isAuthenticated = computed(() => signedIn.value);

  // The cached guide application (useGuideRegistration) belongs to the account
  // that loaded it: a new session or a sign-out makes it stale.
  const guideRegistrationLoaded = useState<boolean>(GUIDE_REGISTRATION_LOADED_KEY, () => false);

  /**
   * Hand a token just returned by login / verify-code to the server, which
   * stores it as an HttpOnly cookie (after checking it against `user/me`).
   * Throws when the server refuses it.
   */
  async function startSession(token: string, account?: User | null) {
    const res = await $fetch<{ data: { user: User | null } }>("/api/session", {
      method: "POST",
      body: { token },
    });
    signedIn.value = true;
    // `GET user/me` (fetched by the server just now) is authoritative, e.g. for
    // `type`, which decides where the user lands; the login payload fills gaps.
    const me = res.data?.user ?? null;
    user.value = me || account ? ({ ...(account ?? {}), ...(me ?? {}) } as User) : null;
    guideRegistrationLoaded.value = false;
  }

  function setUser(value: User | null) {
    user.value = value;
  }

  /** Forget the session locally (cookies already gone, or being cleared). */
  function dropLocalSession() {
    signedIn.value = false;
    user.value = null;
    guideRegistrationLoaded.value = false;
  }

  /**
   * Load the signed-in account from `GET user/me` (→ `{ id, name, email,
   * phone_code, phone, image, locale, type }`). Reuses the cached user when it
   * already carries a `type`; returns `null` when signed out or when the
   * request fails. Only a 401 (token rejected) ends the local session, so
   * callers can tell "signed out" (`isAuthenticated` false) from a transient
   * failure (429 throttle, 5xx, network), which must not look like a logout.
   */
  async function fetchUser(force = false): Promise<User | null> {
    if (!signedIn.value) return null;
    if (!force && user.value?.type) return user.value;
    try {
      // The caller (auth middleware) decides where a rejected session goes.
      const res = await useApi()<ApiResponse<User>>("user/me", { skipAuthRedirect: true } as Record<string, unknown>);
      user.value = res.data ?? null;
    } catch (err) {
      const status = (err as { status?: number; statusCode?: number })?.status ??
        (err as { statusCode?: number })?.statusCode;
      if (status === 401) dropLocalSession();
      return null;
    }
    return user.value;
  }

  /**
   * Sign out. The server first revokes this device's token on the backend
   * (`POST user/auth/logout`), then drops the HttpOnly cookie — see
   * server/api/session.delete.ts. Other devices stay signed in.
   */
  async function logout() {
    try {
      await $fetch("/api/session", { method: "DELETE" });
    } catch {
      // Still clear local state: the user asked to leave.
    }
    dropLocalSession();
    clearNuxtData();
    return navigateTo("/login");
  }

  return {
    user,
    isAuthenticated,
    startSession,
    setUser,
    fetchUser,
    dropLocalSession,
    logout,
  };
}
