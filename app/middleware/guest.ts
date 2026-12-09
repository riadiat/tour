import type { UserRole } from "~/types";

/**
 * Named route middleware for sign-up pages meant only for guests:
 * `definePageMeta({ middleware: "guest" })`. A signed-in account is sent to its
 * own home (visitor → /profile, guide → /guide, company → /company), or to the
 * home page when its type is unknown.
 *
 * Exceptions, for the guide / company wizards (`resumeApplication` in the page
 * meta): a signed-in account may stay when
 *  - it has an unfinished application of that kind (started, not approved),
 *    so the wizard resumes at step 2/3 after a login or reload; or
 *  - it is a visitor sent here by "Sign in with Riadiat" on /register
 *    (`?from=riadiat`): a Riadiat account becomes a guide / company here.
 *
 * When the session exists but the account can't be loaded (expired token), the
 * page stays reachable so the visitor isn't stuck.
 */
declare module "#app" {
  interface PageMeta {
    /** Guest-only sign-up page whose application a signed-in account may still finish. */
    resumeApplication?: "guide" | "company";
  }
}

const ROLE_HOME: Record<UserRole, string> = {
  company: "/company",
  guide: "/guide",
  visitor: "/profile",
};

export default defineNuxtRouteMiddleware(async (to) => {
  const { isAuthenticated, fetchUser } = useAuth();
  if (!isAuthenticated.value) return;

  const user = await fetchUser();
  if (!user) return;

  const kind = to.meta.resumeApplication;
  if (kind) {
    if (to.query.from === "riadiat" && user.type === "visitor") return;
    try {
      // The guide application is shared (one request per page load: the login
      // redirect, this middleware and the wizard all reuse it).
      const state = await (kind === "guide" ? useGuideRegistration().load() : useAuthApi().companyStatus());
      if (state?.started && state.status?.value !== "approved") return;
    } catch {
      // No application (403/404) or the API is down: treat as nothing to resume.
    }
  }

  const localePath = useLocalePath();
  return navigateTo(localePath(ROLE_HOME[user.type as UserRole] ?? "/"), { replace: true });
});
