# Detection Cheatsheet

Grep/AST signals for `static`/`compiler` rules, so reviews are mechanical and
repeatable. Patterns are ripgrep-style; treat them as **candidates** — confirm in
context before fixing. `review`-tier rules are intentionally absent (judgment only).

Run from repo root, scoped to `app/`, `pages/`, `components/`, `nuxt.config.ts`.

---

## Media & Fonts

| Rule | Pattern (rg) | Confirm |
|---|---|---|
| media-lcp-image | `loading="lazy"` near `Hero`/first `<(nuxt-img\|NuxtImg)>` in `*Hero.vue` | Is it the LCP element? |
| media-modern-format | `<(nuxt-img\|NuxtImg)[^>]*\.(png\|jpe?g)"` without `format=` | Raster source, no format |
| media-explicit-dimensions | `<(img\|nuxt-img\|NuxtImg\|video\|iframe)\b(?![^>]*\b(width\|aspect-ratio))` | No width/height/aspect |
| media-lazy-below-fold | `<(nuxt-img\|NuxtImg)\b(?![^>]*loading=)` not in a `*Hero.vue` | Below the fold |
| media-responsive-sizes | `<(nuxt-img\|NuxtImg)\b(?![^>]*sizes=)` width >100px | Not a tiny icon |
| media-no-manual-preload | `rel:\s*["']preload["'].*as:\s*["']image` | Same asset rendered via NuxtImg |
| media-no-cdn-images | `cdn\.vuetifyjs\.com\|flagcdn\.com\|placehold\|picsum\|via\.placeholder` | — |
| font-self-host | `fonts\.googleapis\.com\|fonts\.gstatic\.com` | Not via @nuxt/fonts |
| font-display-swap | `@font-face` block without `font-display` | — |
| font-woff2 | `format\("(opentype\|truetype)"\)` or `src:\s*url\([^)]*\.(otf\|ttf)` w/o a `woff2` src | Weight actually used? |

---

## Hydration & State

| Rule | Pattern (rg) | Confirm |
|---|---|---|
| hydra-nondeterministic | `\{\{[^}]*(Date\|Math\.random\|toLocale\|randomUUID)` | Rendered, not ClientOnly-wrapped |
| hydra-client-branch | `import\.meta\.client\|process\.client` inside `<template>` or render | Divergent output |
| hydra-no-top-level-window | `^\s*(const\|let).*=\s*(window\|document\|navigator\|localStorage)\b` in `<script setup>` top level | Not inside a fn/onMounted |
| hydra-client-only | chart/map/editor component tag not wrapped by `<ClientOnly>` | Browser-only lib |
| hydra-valid-html | `<p>[^<]*<div\|<p>.*<p>` | Invalid nesting |
| state-ssr-safe | `^export const \w+ = (ref\|reactive)\(` at module scope | Mutated shared state |
| state-use-state-key | `useState\(\s*\(\)` (no key as first arg) | — |

---

## Bundle / Build / Third-Party

| Rule | Pattern (rg) | Confirm |
|---|---|---|
| bundle-lazy-hydrate | `import .* from ["']~/features/.*["']` in a page `<script setup>` for a below-fold section; or `<Lazy\w+\b(?![^>]*hydrate-)` | Below the fold |
| bundle-no-barrel-cycle | in `app/features/<X>/**`: `from ["']~/features/<X>["']` (bare barrel, same feature) | Same-feature self-import |
| bundle-tree-shaking | `import \w+ from ["']lodash["']\|import \* as .* from ["']lodash` | CJS namespace import |
| bundle-icons | `import \* as .* from ["']@mdi/js` | Whole pack |
| bundle-heavy-lib-lazy | top-level `import .* from ["'](apexcharts\|chart\.js\|leaflet\|quill\|@tiptap\|pdfjs\|xlsx)` | Needed eagerly? |
| bundle-heavy-lib-replace | `from ["']moment["']\|import \w+ from ["']lodash["']\|from ["']axios` | — |
| bundle-async-component-fallback | `defineAsyncComponent\(\s*\(\)\s*=>` (functional form, no options) | User-visible |
| build-compress | `nuxt.config`: no `compressPublicAssets` | — |
| tp-use-script | `useHead\([^)]*script:` with external `src`; raw `<script src="http` | Third-party |
| sec-external-link-rel | `target="_blank"(?![^>]*rel=)` | — |

---

## Reactivity / Rendering

| Rule | Pattern (rg) | Confirm |
|---|---|---|
| reactive-shallow-state | `(ref\|reactive)\(` assigned a large array/instance | Replaced wholesale, big |
| reactive-mark-raw | `reactive\(\{[^}]*new [A-Z]\w+\(` | Class instance in reactive |
| reactive-prefer-computed | `watch\([^)]*\)\s*=>\s*\{[^}]*\.value\s*=` | Derived-state-in-watch |
| reactive-deep-watch-cost | `watch\([^)]*\{\s*deep:\s*true` | Large source, shallow reads |
| reactive-toref-destructure | `const \{[^}]+\}\s*=\s*(props\|reactive\()` | Reactivity lost |
| render-vif-vshow | `v-show=` on a Heavy/Dashboard/Chart component | Cost + frequency |
| render-virtualize-lists | `v-for` over a known-large source w/o virtual-scroll | Hundreds+ rows |
| render-key-stability | `v-for="\([^,]+,\s*(\w+)\)[^"]*"\s+:key="\1"` or `v-for` with no `:key` | Reorders/filters |
| render-no-inline-literal | `:\w+="\{` or `@\w+="\(\)\s*=>` inside a `v-for` | Hot path |
| render-content-visibility | `content-visibility:\s*auto` without `contain-intrinsic-size` | CLS risk |

---

## Accessibility

| Rule | Pattern (rg) | Confirm |
|---|---|---|
| a11y-img-alt | `<(img\|nuxt-img\|NuxtImg)\b(?![^>]*\balt=)` | — |
| a11y-form-labels | `<(input\|select\|textarea)\b(?![^>]*(aria-label\|id=))` | No `<label for>` |
| a11y-semantic-interactive | `<(div\|span)\b[^>]*@click` w/o `role=`/`tabindex` | — |
| a11y-focus-visible | `outline:\s*(none\|0)` without nearby `:focus-visible` | — |
| a11y-aria-roles | `<v-btn\b[^>]*icon\b(?![^>]*aria-label)` ; custom tabs/modal w/o ARIA | Icon-only / widget |
| a11y-lang-dir | `nuxt.config`/app root: missing `lang`/`dir` | RTL Arabic |
| a11y-heading-order | **Per page, not per file.** In the `pages/**/*.vue`, list child components in source order; in each run `<h[1-6]` (rg `-o`), resolving wrappers via the map below; concat → check no down-jump >1 and exactly one `h1`. | Cross-component outline |

---

## Security (flag-first — never silent-fix)

| Rule | Pattern (rg) | Confirm |
|---|---|---|
| sec-no-raw-html | `v-html=` bound to non-constant | User/API data |
| sec-public-config | `public:\s*\{[^}]*(secret\|token\|key\|password)` (case-insensitive) | Real secret |
| sec-validate-fetch-url | `(useFetch\|$fetch\|navigateTo)\([^)]*(route\.query\|params\|\$route)` | Unvalidated |
| sec-no-eval | `\beval\(\|new Function\(\|setTimeout\(\s*["']` | Dynamic content |

---

## Memory / Lifecycle

| Rule | Pattern (rg) | Confirm |
|---|---|---|
| leak-uncleaned-listener | `addEventListener\(` without a matching `removeEventListener` in file | onUnmounted/onScopeDispose present? |
| leak-uncleaned-timer | `setInterval\(` without `clearInterval` in file | — |
| leak-uncleaned-observer | `new (Intersection\|Resize\|Mutation)Observer` without `.disconnect()` | — |
| leak-watch-stop | `watch(Effect)?\(` inside a callback/singleton w/o captured stop | Outside component scope |

---

## TypeScript (compiler-tier — verify with `vue-tsc --noEmit` / `nuxi typecheck`)

| Rule | Pattern (rg) | Confirm |
|---|---|---|
| ts-typed-props | `defineProps\(\{` (runtime form) | Generic feasible |
| ts-typed-emits | `defineEmits\(\[` (array form) | — |
| ts-typed-fetch | `useFetch\(["']` / `$fetch\(` with no `<T>` and result used as any | — |
| ts-no-any | `:\s*any\b\|as any\b\|@ts-ignore` | — |
| ts-vue-tsc-clean | run `nuxi typecheck` | 0 errors |

---

## SEO

| Rule | Pattern (rg) | Confirm |
|---|---|---|
| seo-meta | routable `pages/*.vue` with no `useSeoMeta\|useHead` title | — |
| seo-canonical | multi-URL page, no `rel:\s*["']canonical` | — |
| seo-og-tags | no `ogImage`/`og:image`, or raw missing path | 1200×630 |

---

## Notes for the agent

- **House style — images are `<nuxt-img>` (kebab-case).** This repo writes
  `@nuxt/image` as the kebab auto-import `<nuxt-img>` (per `CLAUDE.md`), not
  `<NuxtImg>`. The image patterns above match both casings; when **emitting** a
  fix, write `<nuxt-img>` to match the surrounding code.
- **House style — fonts are manually self-hosted "Somar".** The loaded family is
  Somar via hand-written `@font-face` in `app/assets/scss/_fonts.scss`, currently
  serving `.otf` (`format("opentype")`) and size-matched to Cairo with a tuned
  `size-adjust`. Consequences: `font-self-host` finds nothing (already local);
  `font-woff2` **is** a real, valid finding (convert the used Somar cuts to woff2,
  list woff2 first, keep the `.otf` as fallback **and keep `size-adjust`**). Do
  **not** "fix" fonts by migrating Somar into `@nuxt/fonts` — that drops the
  size-adjust tuning. Apply every `font-` fix as raw CSS in `_fonts.scss`.
- **Heading-order is a page-level check (`a11y-heading-order`).** Headings live in
  auto-imported child components, so a single-file grep never sees a skip — assemble
  the outline across the page's component tree in template source order. **Heading
  wrapper map** (a shared component emits a fixed level the call site doesn't show):
  `AppHeading` → `<h2>`; every `*Hero.vue` title → `<h1>`. Extend this map when a new
  heading-rendering wrapper appears. Also: text inside a clickable/`role="button"`
  element must be a `<span>`, never `<hN>` (it silently pushes the outline down a level).
- A grep hit is a **candidate**, not a verdict — open the file and confirm context
  (is the image really the LCP element? is the state really shared/mutated?).
- Prefer AST over regex when a parser is available (e.g. `vue-tsc`, ESLint with
  `eslint-plugin-vue` / `vuejs-accessibility`) — regex misses multi-line cases.
- For `compiler`-tier rules, the authoritative check is running the tool, not grep.
- After any auto-fix, re-run the rule's detection — a clean result is the proof.
