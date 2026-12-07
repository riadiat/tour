import type { ApiResponse, User } from "~/types";

const TOKEN_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

/**
 * Auth state as a composable (this project uses composables + useState instead
 * of Pinia). `useState` gives a single SSR-safe shared instance across the app;
 * the token lives in a cookie so it survives reloads and is readable during SSR
 * by the API plugin.
 *
 * The user object is NOT persisted: after a reload only the token survives, so
 * anything that needs the account (e.g. its `type` for role-gated routes) calls
 * `fetchUser()`, which loads `GET user/me` once and caches it in state.
 */
export function useAuth() {
  const tokenCookie = useCookie<string | null>("auth_token", {
    maxAge: TOKEN_MAX_AGE,
    path: "/",
    sameSite: "lax",
  });

  const user = useState<User | null>("auth.user", () => null);

  const isAuthenticated = computed(() => !!tokenCookie.value);

  function setToken(token: string) {
    tokenCookie.value = token;
  }

  function setUser(value: User | null) {
    user.value = value;
  }

  /**
   * Load the signed-in account from `GET user/me` (→ `{ id, name, email,
   * phone_code, phone, image, locale, type }`). Reuses the cached user when it
   * already carries a `type`; returns `null` when signed out or when the
   * request fails (a rejected token is handled by the API plugin's 401 hook).
   */
  async function fetchUser(force = false): Promise<User | null> {
    if (!tokenCookie.value) return null;
    if (!force && user.value?.type) return user.value;
    try {
      const res = await useApi()<ApiResponse<User>>("user/me");
      user.value = res.data ?? null;
    } catch {
      return null;
    }
    return user.value;
  }

  function logout() {
    user.value = null;
    tokenCookie.value = null;
    return navigateTo("/login");
  }

  return {
    user,
    token: computed(() => tokenCookie.value),
    isAuthenticated,
    setToken,
    setUser,
    fetchUser,
    logout,
  };
}
