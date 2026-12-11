import type { UserRole } from "~/types";

/**
 * Named route middleware: `definePageMeta({ middleware: "auth", role: "company" })`.
 *
 * - Guests (not signed in) go to /login with `?redirect=<requested
 *   path>`, so the login page can send them back once signed in.
 * - When the page declares a `role`, the account is loaded from `GET user/me`
 *   (cached in `useAuth().user`) and its real `type` must match. A signed-in
 *   user with another role is sent to their own home: company → /company,
 *   guide → /guide, visitor → /profile. Those targets never require the role
 *   that was just refused, so this cannot loop.
 *
 * This is a UX guard only: the backend still authorizes every `company/*` and
 * `tours/guide/*` request (403 for the wrong account type).
 */
declare module "#app" {
  interface PageMeta {
    /** Account type allowed on this page (checked by the `auth` middleware). */
    role?: UserRole;
    /** Company screen that works before the application is approved (settings). */
    allowInactive?: boolean;
  }
}

const ROLE_HOME: Record<UserRole, string> = {
  company: "/company",
  guide: "/guide",
  visitor: "/profile",
};

export default defineNuxtRouteMiddleware(async (to) => {
  const localePath = useLocalePath();
  const { isAuthenticated, fetchUser } = useAuth();

  const toLogin = () =>
    navigateTo(localePath({ path: "/login", query: { redirect: to.fullPath } }));

  if (!isAuthenticated.value) return toLogin();

  const role = to.meta.role;
  if (!role) return;

  const user = await fetchUser();
  if (!user) {
    // Token rejected (401: fetchUser ended the session): sign in again.
    if (!isAuthenticated.value) return toLogin();
    // Still signed in, but `user/me` failed for another reason (429 throttle
    // right after a burst of reloads / a locale switch, 5xx, network). That
    // is not a logout: let the page load (the backend still authorizes each
    // request, and the page shows its own load error) instead of bouncing a
    // valid session to /login.
    return;
  }

  // A company keeps `type: "visitor"` until its application is approved. Once
  // the application is submitted it may enter the dashboard: the layout shows
  // "your application is under review" (company-cycle doc §2) and only the
  // screens open before approval (settings: profile + bank account) load.
  if (role === "company" && user.type === "visitor") {
    const application = await useAuthApi().companyStatus().catch(() => null);
    const code = application?.status?.value;
    if (application?.started && code && code !== "draft") return;
  }

  if (user.type !== role) {
    const home = ROLE_HOME[user.type as UserRole] ?? "/";
    return navigateTo(localePath(home), { replace: true });
  }
});
