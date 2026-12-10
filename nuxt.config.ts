// https://nuxt.com/docs/api/configuration/nuxt-config

import { PRIVATE_PATH_PREFIXES, SITE_URL_DEFAULT, robotsDisallowRules } from "./shared/utils/seo";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  app: {
    head: {
      // Locale-aware title template, description, Open Graph, canonical and
      // hreflang live in useSiteSeo() (app.vue) and usePageSeo() (pages).
      // Static, language-neutral tags stay here.
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#1fb9b3" },
      ],
      link: [
        { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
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

  // Canonical origin for sitemap, robots.txt, canonical/hreflang and JSON-LD
  // URLs. Production is jawlat.riadiat.sa; override with NUXT_SITE_URL (and set
  // NUXT_SITE_ENV=staging on non-production deploys so they serve noindex).
  site: {
    url: SITE_URL_DEFAULT,
    name: "Riadiat Tours",
  },

  // Private / transactional areas (shared/utils/seo.ts): robots.txt Disallow +
  // `X-Robots-Tag: noindex` / meta robots, and the sitemap skips them. The
  // module adds the /en-prefixed variants itself via i18n.
  robots: {
    disallow: robotsDisallowRules(),
  },

  // sitemap_index.xml → one sitemap per locale, each URL with its ar/en/
  // x-default alternates. Static pages come from the pages dir; detail pages
  // (tours, guides, exhibitions, experiences, places, cities) from
  // server/api/__sitemap__/urls.ts, which reads the live API.
  sitemap: {
    sources: ["/api/__sitemap__/urls"],
    exclude: [
      ...PRIVATE_PATH_PREFIXES.flatMap((p) => [p, `${p}/**`]),
      "/cities/*/guide/success",
    ],
    // The API list endpoints are slow-ish; rebuild at most every 30 minutes.
    cacheMaxAgeSeconds: 1800,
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
    // root path — so a src of "/img/hero/tour-1.jpg" maps to app/assets/images/img/hero/tour-1.jpg.
    // Keep everything under img/: a top-level folder named like a page route
    // (tours/, guides/…) makes the dev static server 301 "/tours" → "/tours/",
    // which loops with server/middleware/seo-redirects.ts.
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
