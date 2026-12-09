import type { RegistrationState } from "~/types";

const STATE_KEY = "guide-registration";
/** Exported for useAuth, which marks the cache stale on sign-in / sign-out. */
export const GUIDE_REGISTRATION_LOADED_KEY = "guide-registration.loaded";

/**
 * The signed-in account's guide application (`GET guide-registration`), loaded
 * ONCE and shared by everything that needs it: the login redirect, the guest
 * middleware on /register/guide, the wizard page and the profile banner.
 *
 * - `load()` returns the cached state; concurrent callers share one request.
 *   The state lives in `useState`, so what SSR loaded is reused on hydration.
 * - `set(state)` stores the fresh state a step submit / draft save returned
 *   (those endpoints answer with the same shape), so no re-fetch is needed.
 * - `reset()` forgets it. useAuth marks it stale on sign-in / sign-out, so
 *   another account never sees the previous one's application.
 *
 * Failures resolve to `null` (no application, or API down) and are not cached,
 * so a later navigation can try again.
 */
export function useGuideRegistration() {
  const nuxtApp = useNuxtApp() as ReturnType<typeof useNuxtApp> & {
    _guideRegistrationLoad?: Promise<RegistrationState | null>;
  };
  const state = useState<RegistrationState | null>(STATE_KEY, () => null);
  const loaded = useState<boolean>(GUIDE_REGISTRATION_LOADED_KEY, () => false);
  const { isAuthenticated } = useAuth();
  const authApi = useAuthApi();

  async function load(force = false): Promise<RegistrationState | null> {
    if (!isAuthenticated.value) return null;
    if (loaded.value && !force) return state.value;
    // Per-app (per-request on the server), so requests never share a promise.
    if (!force && nuxtApp._guideRegistrationLoad) return nuxtApp._guideRegistrationLoad;
    const request = authApi
      .guideStatus()
      .then((data) => {
        state.value = data ?? null;
        loaded.value = true;
        return state.value;
      })
      .catch(() => null)
      .finally(() => {
        if (nuxtApp._guideRegistrationLoad === request) nuxtApp._guideRegistrationLoad = undefined;
      });
    nuxtApp._guideRegistrationLoad = request;
    return request;
  }

  function set(value: RegistrationState | null | undefined) {
    if (!value) return;
    state.value = value;
    loaded.value = true;
  }

  function reset() {
    state.value = null;
    loaded.value = false;
    nuxtApp._guideRegistrationLoad = undefined;
  }

  return { state, load, set, reset };
}
