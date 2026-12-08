// https://nuxt.com/docs/api/configuration/nuxt-config

// Logged-in / transactional sections that must not be indexed. robots.txt
// matches by prefix, so the guide dashboard is written as "/guide$" + "/guide/"
// to avoid also blocking the public /guides/:id profiles.
const PRIVATE_ROUTES = [
  "/company",
  "/guide$",
  "/guide/",
  "/profile",
  "/checkout",
  "/login",
  "/register",
  "/forgot-password",
];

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
    "@nuxtjs/robots",
    "@nuxtjs/sitemap",
  ],

  // Canonical origin for sitemap/robots/canonical URLs. Set NUXT_SITE_URL in
  // .env (e.g. https://example.com) — nuxt-site-config reads it automatically.
  site: {
    name: "Riadiat Tours",
  },

  // Private / transactional areas: keep them out of search results (robots
  // adds `X-Robots-Tag: noindex` + a robots.txt Disallow, and the sitemap
  // skips them). The module adds the /en-prefixed variants itself via i18n.
  robots: {
    disallow: PRIVATE_ROUTES,
  },

  // No routeRules caching for HTML on purpose: the header varies by the auth
  // cookie, so a cached page could leak one user's header to another.

  nitro: {
    // Ship pre-compressed gzip/brotli copies of public assets.
    compressPublicAssets: { gzip: true, brotli: true },
  },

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
    // Runtime vue-i18n options (Arabic plural rules), resolved inside i18n/.
    vueI18n: "./i18n.config.ts",
    locales: [
      { code: "ar", language: "ar-SA", name: "العربية", file: "ar.json", dir: "rtl" },
      { code: "en", language: "en-US", name: "English", file: "en.json", dir: "ltr" },
    ],
  },

  // "Somar" is self-hosted via @font-face in app/assets/css/fonts.css (files in
  // app/assets/fonts/somar/), with a hand-made "Somar Fallback" face, so no
  // web-font provider is needed.
  css: ["~/assets/css/fonts.css"],

  fonts: {
    defaults: {
      fallbacks: {
        "sans-serif": ["Arial"],
      },
    },
  },

  image: {
    // Source images live in app/assets/images (kept out of the deployed dist).
    // `dir` is resolved against srcDir (app/), and its contents are served at the
    // root path — so a src of "/hero/tour-1.jpg" maps to app/assets/images/hero/tour-1.jpg.
    dir: "assets/images",
    // API-hosted images (tours, guides, cities…) must be listed here, otherwise
    // <NuxtImg> passes them through untouched: no resize, no WebP, full bytes.
    domains: ["api.riadiat.sa"],
    // Browser cache for optimized images (default is 60–300s). The URL encodes
    // size/format, and API uploads get a new storage id when replaced, so a
    // month is safe. ignoreCacheControl: don't inherit the API's short max-age.
    ipx: {
      maxAge: 2592000,
      fs: { maxAge: 2592000 },
      http: { maxAge: 2592000, ignoreCacheControl: true },
    },
    format: ["avif", "webp"],
    quality: 70,
  },

  runtimeConfig: {
    public: {
      // Base URL for the app's REST API — set API_BASE in your .env.
      apiBaseURL: process.env.API_BASE || "",
      // Main Riadiat platform: workspace booking (login, request, payment)
      // happens there. Override with NUXT_PUBLIC_RIADIAT_URL.
      riadiatUrl: "https://riadiat.sa",
      // Tamara pay-in-3 is only offered for totals in this range (SAR). Set to
      // the limits in the merchant's Tamara contract via
      // NUXT_PUBLIC_TAMARA_MIN_TOTAL / NUXT_PUBLIC_TAMARA_MAX_TOTAL.
      tamaraMinTotal: 100,
      tamaraMaxTotal: 5000,
    },
  },

  typescript: {
    strict: true,
    // Keep vue-tsc off the dev/build hot path; run it as a separate gate.
    typeCheck: false,
  },
});
