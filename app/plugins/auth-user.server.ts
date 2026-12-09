import type { ApiResponse, User } from "~/types";

/**
 * Load the signed-in account during SSR.
 *
 * Only the session survives a reload (the user object isn't persisted), so
 * without this the server rendered every signed-in page as if the name, avatar
 * and checkout details were unknown, and the browser filled them in after
 * hydration: a flash, hydration-mismatch warnings, and checkout briefly
 * flagging its pre-filled fields as empty. Loading `GET user/me` here puts the
 * account into `useAuth().user` (useState) before any page or layout renders,
 * and the payload hands it to the client, which then doesn't fetch it again.
 *
 * A rejected token (401) ends the session right here: both session cookies are
 * cleared and the page renders as a guest. It must NOT go through the API
 * plugin's 401 → /login redirect: this runs on every page, /login included,
 * so that would loop. Any other failure leaves the user null, as before.
 *
 * Runs after `api.ts` (plugins load in file-name order), whose `$api` it uses.
 */
export default defineNuxtPlugin({
  name: "auth-user",
  async setup() {
    const { isAuthenticated, user, setUser, dropLocalSession } = useAuth();
    if (!isAuthenticated.value || user.value) return;
    // Create these before the await: composables need the Nuxt context, which
    // an await can drop. Same names/path as server/utils/session.ts.
    const tokenCookie = useCookie("tour_auth_token", { path: "/" });
    const flagCookie = useCookie("auth_session", { path: "/" });
    const api = useApi();

    try {
      // `skipAuthRedirect` is read by the api plugin's onResponseError.
      const opts = { skipAuthRedirect: true } as Record<string, unknown>;
      const res = await api<ApiResponse<User>>("user/me", opts);
      setUser(res.data ?? null);
    } catch (err) {
      const status = (err as { status?: number; statusCode?: number })?.status ??
        (err as { statusCode?: number })?.statusCode;
      if (status === 401) {
        tokenCookie.value = null;
        flagCookie.value = null;
        dropLocalSession();
      }
    }
  },
});
