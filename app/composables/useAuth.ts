import type { User } from "~/types";

const TOKEN_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

/**
 * Auth state as a composable (this project uses composables + useState instead
 * of Pinia). `useState` gives a single SSR-safe shared instance across the app;
 * the token lives in a cookie so it survives reloads and is readable during SSR
 * by the API plugin.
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
    logout,
  };
}
