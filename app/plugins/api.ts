import { $fetch } from "ofetch";

// Single configured ofetch instance for the whole app. Injected as `$api`
// (typed below) and surfaced through the `useApi()` composable. Every request
// gets the JSON Accept header + bearer token; a rejected token bounces to login.
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();

  const api = $fetch.create({
    baseURL: config.public.apiBaseURL as string,
    onRequest({ options }) {
      // Tell the API we expect JSON so an unauthenticated request returns a
      // clean 401 instead of an HTML login redirect that would fail to parse.
      options.headers.set("Accept", "application/json");

      // Forward the active UI language so the backend localizes its payload
      // (the `x-localization: ar|en` header every endpoint in the collection
      // reads). Resolved lazily at request time so it tracks locale switches;
      // guarded in case a request fires outside a Nuxt context.
      try {
        const locale = (useNuxtApp() as unknown as { $i18n?: { locale: unknown } }).$i18n?.locale;
        const lang = (isRef(locale) ? locale.value : locale) as string | undefined;
        if (lang) {
          options.headers.set("x-localization", lang);
        }
      } catch {
        // No Nuxt context available — skip the header.
      }

      const token = useCookie("auth_token").value;
      if (token) {
        options.headers.set("Authorization", `Bearer ${token}`);
      }
    },
    onResponseError({ response }) {
      // Only redirect when we actually sent a token and it was rejected (an
      // expired/invalid session). An anonymous 401 (public page hitting a gated
      // endpoint) must not hijack navigation.
      if (response.status === 401 && useCookie("auth_token").value) {
        navigateTo("/login");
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
