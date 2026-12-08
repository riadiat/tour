import { $fetch } from "ofetch";

// Single configured ofetch instance for the whole app. Injected as `$api`
// (typed below) and surfaced through the `useApi()` composable. Every request
// gets the JSON Accept header + the session; a rejected token bounces to login.
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();

  // Interceptors run whenever a request fires — often after an `await` inside a
  // useAsyncData handler, where the implicit Nuxt context is already gone. Use
  // the app instance captured here (per-request on the server) and re-enter its
  // context explicitly, so useCookie/useState/navigateTo never run context-less
  // (E1001). NOTE: `runWithContext` returns a Promise here, so it MUST be
  // awaited (sync use once sent "Bearer [object Promise]" → API 500s).
  //
  // Token handling (the token is an HttpOnly cookie, invisible to page JS):
  // - Server (SSR): read the cookie and call the API directly with the bearer.
  // - Browser, signed in: call the same-origin proxy `/api/backend/**`, which
  //   attaches the bearer server-side (server/api/backend/[...path].ts).
  // - Browser, signed out: call the API directly (no token to attach), so the
  //   backend's per-IP throttles see the real client IP.
  const serverToken = async () =>
    import.meta.server
      ? (await nuxtApp.runWithContext(() => useCookie<string | null>("auth_token", { readonly: true }).value)) || null
      : null;
  const signedIn = async () =>
    !!(await nuxtApp.runWithContext(() => useState<boolean>("auth.signedIn").value));

  const api = $fetch.create({
    baseURL: config.public.apiBaseURL as string,
    async onRequest({ options }) {
      // Tell the API we expect JSON so an unauthenticated request returns a
      // clean 401 instead of an HTML login redirect that would fail to parse.
      options.headers.set("Accept", "application/json");

      // Forward the active UI language (`ar` | `en`) so the backend localizes
      // its payload. Resolved at request time so it tracks locale switches.
      // Sent under every name the backend uses: `locale`, `lang` (the one the
      // API actually honours today) and `x-localization` (in the collection).
      const locale = (nuxtApp as unknown as { $i18n?: { locale: unknown } }).$i18n?.locale;
      const lang = (isRef(locale) ? locale.value : locale) as string | undefined;
      if (lang === "ar" || lang === "en") {
        options.headers.set("locale", lang);
        options.headers.set("lang", lang);
        options.headers.set("x-localization", lang);
      }

      if (import.meta.server) {
        const token = await serverToken();
        if (token) options.headers.set("Authorization", `Bearer ${token}`);
      } else if (await signedIn()) {
        options.baseURL = "/api/backend";
      }
    },
    async onResponseError({ response }) {
      // Only redirect when we actually sent a token and it was rejected (an
      // expired/invalid session). An anonymous 401 (public page hitting a gated
      // endpoint) must not hijack navigation.
      if (response.status === 401 && (import.meta.server ? await serverToken() : await signedIn())) {
        nuxtApp.runWithContext(() => navigateTo("/login"));
      }
    },
  });

  return {
    provide: { api },
  };
});

// Strongly type `$api` everywhere it's consumed so callers never re-cast
// `useNuxtApp().$api`.
type ApiClient = typeof $fetch;

declare module "#app" {
  interface NuxtApp {
    $api: ApiClient;
  }
}

declare module "vue" {
  interface ComponentCustomProperties {
    $api: ApiClient;
  }
}
