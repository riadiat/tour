import { $fetch } from "ofetch";

// Single configured ofetch instance for the whole app. Injected as `$api`
// (typed below) and surfaced through the `useApi()` composable. Every request
// gets the JSON Accept header + bearer token; a rejected token bounces to login.
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();

  // Interceptors run whenever a request fires — often after an `await` inside a
  // useAsyncData handler, where the implicit Nuxt context is already gone. Use
  // the app instance captured here (per-request on the server) and re-enter its
  // context explicitly, so useCookie/navigateTo never run context-less (E1001)
  // and the locale/token headers are never silently dropped.
  // NOTE: `runWithContext` returns a Promise here, so the token MUST be awaited.
  // Using it synchronously sent `Authorization: Bearer [object Promise]` on every
  // request (even anonymous ones), which the backend answers with a 500.
  const authToken = async () =>
    (await nuxtApp.runWithContext(() => useCookie<string | null>("auth_token").value)) || null;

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

      const token = await authToken();
      if (token) {
        options.headers.set("Authorization", `Bearer ${token}`);
      }
    },
    async onResponseError({ response }) {
      // Only redirect when we actually sent a token and it was rejected (an
      // expired/invalid session). An anonymous 401 (public page hitting a gated
      // endpoint) must not hijack navigation.
      if (response.status === 401 && (await authToken())) {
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
