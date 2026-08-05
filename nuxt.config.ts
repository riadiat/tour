// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  app: {
    head: {
      // Locale-aware title/description + Open Graph text live in app.vue via
      // useSeoMeta (they react to the active language). Static, language-neutral
      // tags stay here.
      titleTemplate: "%s",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#1fb9b3" },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
        { rel: "apple-touch-icon", href: "/favicon.svg" },
      ],
    },
  },

  modules: [
    "@nuxtjs/tailwindcss",
    "@nuxtjs/i18n",
    "@nuxt/image",
    "@nuxt/fonts",
    "nuxt-swiper",
  ],

  // Point the Tailwind module at our single CSS entry (holds the @tailwind
  // directives + the light/dark theme tokens) so it isn't injected twice.
  tailwindcss: {
    cssPath: "~/assets/css/main.css",
  },

  // Flat component tree: no feature folders on this project. `pathPrefix: false`
  // means a component is referenced by its filename alone (e.g. <AppHeader />,
  // <AppTextField />) regardless of the sub-folder it lives in.
  components: [{ path: "~/components", pathPrefix: false }],

  // Bilingual: Arabic (RTL) is the default & unprefixed locale; English (LTR)
  // is served under /en. The html lang/dir attributes are bound in app.vue.
  i18n: {
    strategy: "prefix_except_default",
    defaultLocale: "ar",
    langDir: "locales",
    detectBrowserLanguage: false,
    locales: [
      { code: "ar", language: "ar-SA", name: "العربية", file: "ar.json", dir: "rtl" },
      { code: "en", language: "en-US", name: "English", file: "en.json", dir: "ltr" },
    ],
  },

  fonts: {
    families: [{ name: "Cairo", provider: "google" }],
  },

  image: {
    // Source images live in app/assets/images (kept out of the deployed dist).
    // `dir` is resolved against srcDir (app/), and its contents are served at the
    // root path — so a src of "/hero/tour-1.jpg" maps to app/assets/images/hero/tour-1.jpg.
    dir: "assets/images",
    format: ["avif", "webp"],
    quality: 70,
  },

  runtimeConfig: {
    public: {
      // Base URL for the app's REST API — set API_BASE in your .env.
      apiBaseURL: process.env.API_BASE || "",
    },
  },

  typescript: {
    strict: true,
    // Keep vue-tsc off the dev/build hot path; run it as a separate gate.
    typeCheck: false,
  },
});
