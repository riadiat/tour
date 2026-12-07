# Media & LCP (`media-`) · Fonts & Critical CSS (`font-`)

Each rule: **Priority · Impact · Tier · Detect · Why · Bad → Good · Auto-fix · CWV · Related.**

---

## media- — Media & LCP (Critical)

### media-lcp-image
- **Priority** Critical · **Impact** LCP · **Tier** static + runtime
- **Detect** The first large in-viewport image (hero) is `loading="lazy"`, or missing `fetchpriority="high"`, or missing `preload`.
- **Why** A lazily-loaded or late-discovered LCP image directly delays LCP — the heaviest-weighted CWV metric.
- **Bad**
  ```vue
  <NuxtImg src="/hero.png" loading="lazy" />
  ```
- **Good**
  ```vue
  <NuxtImg src="/hero.webp" width="628" height="640"
    sizes="sm:100vw md:50vw lg:628px"
    loading="eager" fetchpriority="high" format="webp" preload />
  ```
- **Auto-fix** Remove `loading="lazy"`; add `fetchpriority="high"` + `preload` prop + `width`/`height` + `sizes`; set `format="webp"`. In a `v-for`, bind `:preload="i === 0"`.
- **CWV** LCP ↓↓, CLS ↓. **Related** `media-explicit-dimensions`, `media-no-manual-preload`, `font-preload-lcp`.

### media-modern-format
- **Priority** High · **Impact** LCP/transfer · **Tier** static
- **Detect** `<NuxtImg>`/`<img>` for a raster asset (`.png`/`.jpg`) without `format="webp"` (or `avif`).
- **Why** AVIF/WebP cut image bytes 30–70% vs PNG/JPG with no visible loss.
- **Bad** `<NuxtImg src="/card.png" />`
- **Good** `<NuxtImg src="/card.png" format="webp" />` (IPX transcodes; source stays PNG)
- **Auto-fix** Add `format="webp"` (or `avif,webp`). **CWV** LCP ↓. **Related** `media-responsive-sizes`.

### media-explicit-dimensions
- **Priority** Critical · **Impact** CLS · **Tier** static
- **Detect** `<img>`/`<NuxtImg>`/`<video>`/`<iframe>` with no `width`+`height` (or `aspect-ratio` CSS).
- **Why** Missing intrinsic size → the browser reflows when the asset loads → layout shift.
- **Bad** `<NuxtImg src="/photo.webp" alt="…" />`
- **Good** `<NuxtImg src="/photo.webp" width="400" height="300" alt="…" />`
- **Auto-fix** Add `width`/`height` matching the asset's intrinsic ratio, or `aspect-ratio` in SCSS. **CWV** CLS ↓↓. **Related** `font-cls-safe`.

### media-lazy-below-fold
- **Priority** High · **Impact** transfer/LCP · **Tier** static
- **Detect** A content image that is **not** the LCP/hero and lacks `loading="lazy"`.
- **Why** Eagerly loading off-screen images steals bandwidth from the LCP image.
- **Guard** NEVER apply to the hero / first viewport image (see `media-lcp-image`).
- **Bad** `<NuxtImg src="/footer-art.webp" />` (far below fold, eager)
- **Good** `<NuxtImg src="/footer-art.webp" loading="lazy" format="webp" sizes="sm:100vw md:50vw lg:33vw" />`
- **Auto-fix** Add `loading="lazy"` to below-fold images only. **CWV** LCP ↓ (indirect). **Related** `media-lcp-image`.

### media-responsive-sizes
- **Priority** Medium · **Impact** transfer · **Tier** static
- **Detect** A `<NuxtImg>` rendered above ~100px wide without a `sizes` attribute.
- **Why** Without `sizes`, IPX can't pick a viewport-appropriate variant; mobile downloads desktop pixels.
- **Bad** `<NuxtImg src="/wide.webp" />`
- **Good** `<NuxtImg src="/wide.webp" sizes="sm:100vw md:50vw lg:33vw" />`
- **Auto-fix** Add `sizes` based on the component's responsive layout. Skip for decorative SVG icons ≤32px. **CWV** LCP ↓. **Related** `media-modern-format`.

### media-no-manual-preload
- **Priority** High · **Impact** LCP · **Tier** static (repo house rule)
- **Detect** A `useHead({ link: [{ rel: 'preload', as: 'image', href: '/images/x.webp' }] })` whose target is also rendered by a `<NuxtImg>`.
- **Why** `<NuxtImg>` rewrites `src` to an IPX URL (`/_ipx/…`). A hand-written preload of the **raw** path never matches the rendered URL → "preloaded but not used" + late LCP discovery.
- **Bad**
  ```ts
  useHead({ link: [{ rel: "preload", as: "image", href: "/images/hero.webp" }] })
  ```
- **Good** Delete the `useHead` link; use the `preload` prop on the `<NuxtImg>` instead (`media-lcp-image`). Only keep a manual `useHead` preload when the LCP image is a CSS `background-image` referencing the raw URL.
- **Auto-fix** Remove the manual preload link; add `preload` prop to the matching `<NuxtImg>`. **CWV** LCP ↓. **Related** `media-lcp-image`.

### media-no-cdn-images
- **Priority** Medium · **Impact** LCP/transfer · **Tier** static (repo house rule)
- **Detect** `src`/`background-image` referencing `cdn.vuetifyjs.com`, `flagcdn.com`, `placehold.co`, `via.placeholder.com`, `picsum.photos`, etc.
- **Why** Third-party image hosts add DNS+TLS handshakes and bypass our year-long immutable cache headers.
- **Bad** `<img src="https://flagcdn.com/sa.svg" />`
- **Good** Local file (`/images/flags/sa.svg`) or an inline SVG data URI for placeholders.
- **Auto-fix** Replace with a local asset path or inline SVG. **CWV** LCP ↓, fewer connections. **Related** `tp-preconnect`.

---

## font- — Fonts & Critical CSS (High)

> **Prerequisite.** Most `font-` auto-fixes route through `@nuxt/fonts` (this repo
> has it: `@nuxt/fonts ^0.13.0` in `package.json`). Before applying a fix, confirm:
> 1. The package is installed — `rg '"@nuxt/fonts"' package.json`. If absent, the
>    auto-fix becomes **"install + register the module first"**: `npm i -D @nuxt/fonts`
>    then add `'@nuxt/fonts'` to `modules` in `nuxt.config.ts`. Do not hand-roll
>    `@font-face` when the module is the project standard.
> 2. It is registered in `nuxt.config.ts` `modules: [...]`. Installed-but-unregistered
>    means none of its defaults (self-host, `font-display: swap`, fallback metric
>    overrides) are active — flag this as the root cause before flagging individual
>    `@font-face` rules.
> 3. If the project deliberately self-hosts via manual `@font-face` instead of the
>    module, apply the raw-CSS form of each fix (`font-display`, `size-adjust`,
>    preload) directly rather than introducing the module.

### font-self-host
- **Priority** High · **Impact** LCP/CLS · **Tier** static
- **Detect** A `<link href="https://fonts.googleapis.com/...">` or `@import url(fonts.googleapis...)` instead of `@nuxt/fonts` / local `@font-face`.
- **Why** Remote font CSS blocks render and adds cross-origin handshakes; self-hosting (or `@nuxt/fonts`, which downloads + serves locally) removes the round-trip.
- **Bad** `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo">`
- **Good** Add `@nuxt/fonts` to modules; reference the family in CSS — it self-hosts automatically.
- **Auto-fix** Install/enable `@nuxt/fonts`; remove the remote link. **CWV** LCP ↓, CLS ↓. **Related** `tp-preconnect`, `font-preload-lcp`.

### font-display-swap
- **Priority** High · **Impact** LCP(text)/CLS · **Tier** static
- **Detect** `@font-face` without `font-display: swap` (or `optional`).
- **Why** Default `font-display: auto` blocks text paint (invisible text / FOIT), delaying text LCP.
- **Bad** `@font-face { font-family: Cairo; src: url(...); }`
- **Good** `@font-face { font-family: Cairo; src: url(...); font-display: swap; }`
- **Auto-fix** Add `font-display: swap`. `@nuxt/fonts` applies this by default. **CWV** LCP ↓. **Related** `font-cls-safe`.

### font-preload-lcp
- **Priority** Medium · **Impact** LCP(text) · **Tier** static
- **Detect** A heading/hero text uses a webfont that is not preloaded, **and only that one face**.
- **Why** Preloading the single font file used above the fold speeds first text paint; preloading *all* weights wastes bandwidth.
- **Bad** No preload → font discovered after CSS parse.
- **Good** `useHead({ link: [{ rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/cairo-700.woff2', crossorigin: '' }] })` for the one above-fold weight (or `@nuxt/fonts` `priority`).
- **Auto-fix** Preload only the LCP weight. **CWV** LCP ↓. **Related** `font-self-host`.

### font-cls-safe
- **Priority** High · **Impact** CLS · **Tier** static
- **Detect** A custom webfont with no `size-adjust`/fallback metric override (`@nuxt/fonts` handles this) and a visibly different fallback.
- **Why** Swapping fallback → webfont reflows text → CLS. Metric-matched fallbacks (`size-adjust`, `ascent-override`) keep the box stable.
- **Bad** `font-family: Cairo, sans-serif;` with no metric adjust.
- **Good** Let `@nuxt/fonts` generate `@font-face` fallback overrides, or define `size-adjust` manually.
- **Auto-fix** Enable `@nuxt/fonts` fallback generation. **CWV** CLS ↓↓. **Related** `font-display-swap`, `media-explicit-dimensions`.

### font-woff2
- **Priority** Medium · **Impact** transfer/LCP(text) · **Tier** static
- **Detect** `@font-face` `src` serving `.otf`/`.ttf` (`format("opentype")`/`format("truetype")`) without a `woff2` source listed first.
- **Why** WOFF2 is ~40–60% smaller than OTF/TTF for identical glyphs. OTF/TTF on the text-LCP path ships heavier-than-necessary, render-affecting bytes. This is the single biggest font-transfer lever and is fully static-detectable — distinct from *where* fonts come from (`font-self-host`), *when* they paint (`font-display-swap`), or *which glyphs* ship (`font-subset`).
- **Bad**
  ```scss
  @font-face {
    font-family: "Somar"; font-weight: 700; font-display: swap;
    src: url("../fonts/somar-bold.otf") format("opentype");
  }
  ```
- **Good**
  ```scss
  @font-face {
    font-family: "Somar"; font-weight: 700; font-display: swap;
    src: url("../fonts/somar-bold.woff2") format("woff2"),
         url("../fonts/somar-bold.otf") format("opentype"); /* fallback */
  }
  ```
- **Auto-fix** Convert the used cuts to `woff2` (`fonttools`/`woff2_compress`), list `woff2` first with the original as fallback. Only convert weights actually referenced; pair with `font-subset` to drop unused scripts. **CWV** LCP(text) ↓, transfer ↓. **Related** `font-self-host`, `font-preload-lcp`, `font-subset`.
- **Note** A passing `font-self-host`/`font-display-swap`/`font-cls-safe` set does **not** imply optimal fonts — check format separately. (This rule exists because an `.otf` self-hosted font passes every other `font-` rule while still shipping ~2× the bytes.)

### font-subset
- **Priority** Low · **Impact** transfer · **Tier** review
- **Detect** Full font file shipped for a single-script UI (e.g. Arabic + Latin only) without subsetting.
- **Why** Unsubset fonts ship glyphs you never render.
- **Fix** Subset to used scripts (`@nuxt/fonts` `subsets: ['arabic','latin']`). **Tier review** — verify glyph coverage before applying. **CWV** LCP ↓. **Related** `font-self-host`.
