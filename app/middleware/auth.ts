import type { UserRole } from "~/types";

/**
 * Named route middleware: `definePageMeta({ middleware: "auth", role: "company" })`.
 *
 * - Guests (no `auth_token` cookie) go to /login with `?redirect=<requested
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
  // Token present but the account can't be loaded (expired / revoked): sign in again.
  if (!user) return toLogin();

  if (user.type !== role) {
    const home = ROLE_HOME[user.type as UserRole] ?? "/";
    return navigateTo(localePath(home), { replace: true });
  }
});
