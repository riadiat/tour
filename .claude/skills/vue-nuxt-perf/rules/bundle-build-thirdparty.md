# Bundle & Code-Splitting (`bundle-`) · Build/Vite/Nitro (`build-`) · Third-Party (`tp-`)

---

## bundle- — Bundle & Code-Splitting (Critical)

### bundle-lazy-hydrate
- **Priority** Critical · **Impact** TBT/bundle · **Tier** static (Nuxt-first)
- **Detect** A below-the-fold section statically imported into a page, OR a `Lazy*` component used **without** a `hydrate-on-*` strategy when it is below the fold.
- **Why** Static imports pull the section into the initial chunk; eager hydration costs main-thread time before the user scrolls. Nuxt's `Lazy` prefix + `hydrate-on-visible` defers both.
- **Bad**
  ```vue
  <script setup>import { Newsletter } from '~/features/home'</script>
  <template><Hero /><Newsletter /></template>
  ```
- **Good**
  ```vue
  <template>
    <Hero />
    <LazyNewsletter hydrate-on-visible />
  </template>
  ```
  Strategies: `hydrate-on-visible` (below fold), `hydrate-on-idle` (non-urgent), `hydrate-on-interaction` (on click/focus), `hydrate-never` (fully static).
- **Auto-fix** Remove the static import; use `<Lazy{Name} hydrate-on-visible>`. **Escape hatch** (non-Nuxt Vue): `defineAsyncComponent` — see `bundle-async-component-fallback`. **CWV** TBT ↓↓, LCP ↓. **Related** `hydra-islands`, `bundle-no-barrel-cycle`.

### bundle-no-barrel-cycle
- **Priority** High · **Impact** bundle/runtime nav break · **Tier** static (repo house rule)
- **Detect** A file under `app/features/<X>/...` importing from `~/features/<X>` (its own feature barrel).
- **Why** The barrel re-exports the importer → Rollup splits a circular chunk graph → broken navigation at runtime + bloated chunks.
- **Bad**
  ```ts
  // inside features/network/components/Foo.vue
  import { networkService } from "~/features/network";
  ```
- **Good**
  ```ts
  import { networkService } from "~/features/network/services/network.service";
  ```
  Page files (`app/pages/...`) may use the barrel for cross-feature imports; same-feature files must deep-import.
- **Auto-fix** Rewrite same-feature barrel imports to deep paths. **Related** `bundle-lazy-hydrate`.

### bundle-tree-shaking
- **Priority** High · **Impact** bundle · **Tier** static
- **Detect** Default/namespace import of a large CJS lib: `import _ from 'lodash'`, `import * as _ from 'lodash'`.
- **Why** Pulls the entire library into the bundle; tree-shaking can't prune CJS namespace imports.
- **Bad** `import _ from 'lodash'; _.debounce(fn, 200)`
- **Good** `import { debounce } from 'lodash-es'` (ESM, tree-shakeable) or `import { debounce } from 'es-toolkit'`.
- **Auto-fix** Replace with named ESM imports (`lodash-es`/`es-toolkit`); add to `build.transpile` if needed. **CWV** TBT ↓. **Related** `bundle-icons`, `build-optimize-deps`.

### bundle-icons
- **Priority** High · **Impact** bundle · **Tier** static
- **Detect** Importing a whole icon pack (`import * as Icons from '@mdi/js'`) or a font-icon CSS bundle when only a handful of glyphs are used.
- **Why** Whole icon sets are hundreds of KB. Tree-shaken SVG paths ship only what's used.
- **Bad** `import * as mdi from '@mdi/js'`
- **Good** Per-icon path imports registered in the project's `mdi-icons` map (this repo: add `mdi-foo` to `app/utils/mdi-icons.ts`; templates keep `<v-icon>mdi-foo</v-icon>`).
- **Auto-fix** Replace namespace import with individual path imports / map entries. **CWV** TBT ↓. **Related** `bundle-tree-shaking`.

### bundle-heavy-lib-lazy
- **Priority** High · **Impact** bundle/TBT · **Tier** static
- **Detect** A heavy lib (`chart.js`/ApexCharts, `leaflet`, `quill`/`tiptap`, `pdf.js`, `xlsx`) imported eagerly at page/component top level when it's only needed on interaction or below the fold.
- **Why** These are 50–300 KB; loading them on first paint inflates TBT.
- **Bad** `import ApexCharts from 'apexcharts'` at module top of a page.
- **Good** Wrap the feature in `<LazyChartPanel hydrate-on-visible>` / `defineAsyncComponent(() => import('...'))`, or dynamic `import()` inside the click handler.
- **Auto-fix** Convert to lazy component or dynamic import. **CWV** TBT ↓↓. **Related** `bundle-heavy-lib-replace`, `bundle-lazy-hydrate`.

### bundle-heavy-lib-replace
- **Priority** Medium · **Impact** bundle · **Tier** static
- **Detect** Deprecated/oversized libs: `moment` (deprecated), full `lodash`, `axios` where `$fetch` suffices.
- **Why** Lighter modern equivalents cut bytes with equal capability.
- **Bad** `import moment from 'moment'`
- **Good** `dayjs` / `date-fns` / native `Intl`+`Temporal`; `$fetch`/`useFetch` instead of `axios`.
- **Auto-fix** Swap the import and adapt call sites (review the diff). **CWV** TBT ↓. **Related** `bundle-heavy-lib-lazy`.

### bundle-async-component-fallback
- **Priority** Medium · **Impact** UX/bundle · **Tier** static
- **Detect** `defineAsyncComponent(() => import('...'))` without `loadingComponent`/`errorComponent`/`timeout` for a user-visible component.
- **Why** Bare async components flash empty on slow networks and silently fail on chunk-load errors.
- **Bad** `const C = defineAsyncComponent(() => import('./Heavy.vue'))`
- **Good**
  ```ts
  const C = defineAsyncComponent({
    loader: () => import('./Heavy.vue'),
    loadingComponent: Spinner, errorComponent: LoadError, timeout: 10000,
  })
  ```
  In Nuxt prefer `Lazy*` (`bundle-lazy-hydrate`); use this for non-Nuxt or dynamic component names. **Related** `bundle-lazy-hydrate`.

### bundle-analyze
- **Priority** Medium · **Impact** bundle · **Tier** runtime
- **Detect** No evidence of bundle inspection before a perf claim; large unexplained chunks.
- **Why** You can't optimize what you don't measure; treemap reveals the real offenders.
- **Fix** Run `npx nuxi analyze` (or `nuxt analyze`); inspect the treemap; act on the largest chunks. **Tier runtime** — confirm deltas by re-running. **Related** `budget-analyze-ci`.

---

## build- — Build / Vite / Nitro (Low)

### build-manual-chunks
- **Priority** Low · **Impact** caching/bundle · **Tier** runtime
- **Detect** A few large vendor libs bundled into route chunks, hurting cache reuse across routes.
- **Why** Splitting stable vendor code into its own chunk keeps it cached across deploys/routes.
- **Good**
  ```ts
  // nuxt.config.ts
  vite: { build: { rollupOptions: { output: { manualChunks: { vendor: ['vue', 'vue-router'] } } } } }
  ```
  Apply only after `nuxi analyze` proves the win. **Tier runtime.** **Related** `bundle-analyze`.

### build-transpile
- **Priority** Low · **Impact** correctness/build · **Tier** static
- **Detect** A dependency shipping untranspiled modern syntax that breaks SSR/build.
- **Fix** Add it to `build: { transpile: ['pkg'] }`. **Related** `bundle-tree-shaking`.

### build-compress
- **Priority** Low · **Impact** transfer · **Tier** static
- **Detect** `nitro.compressPublicAssets` not enabled.
- **Why** Pre-compressing public assets (gzip/brotli) cuts transfer when the CDN doesn't.
- **Good** `nitro: { compressPublicAssets: { gzip: true, brotli: true } }`. **CWV** LCP ↓. **Related** `route-nitro-storage`.

### build-modern-target
- **Priority** Low · **Impact** bundle · **Tier** review
- **Detect** Legacy build targets / unnecessary polyfills for evergreen-only audiences.
- **Fix** Set an appropriate `vite.build.target` (e.g. `esnext`/`es2020`) when legacy browsers aren't required. **Tier review** (depends on audience). **Related** `build-manual-chunks`.

### build-optimize-deps
- **Priority** Low · **Impact** dev-perf/build · **Tier** review
- **Detect** Large CJS deps causing pre-bundle churn or dev slowness.
- **Fix** Add to `vite.optimizeDeps.include`. **Tier review.** **Related** `bundle-tree-shaking`.

---

## tp- — Third-Party Scripts (Medium)

### tp-use-script
- **Priority** Medium · **Impact** TBT/INP · **Tier** static (Nuxt-first)
- **Detect** A third-party `<script>` (analytics, chat, pixels, maps SDK) injected via raw `<script>` / `useHead` script without deferral, or loaded eagerly on boot.
- **Why** Third-party JS on the main thread is a top TBT/INP regressor. Nuxt Scripts (`useScript`) loads with consent, on idle, or on interaction, and keeps it off the critical path.
- **Bad** `useHead({ script: [{ src: 'https://gtag.js' }] })`
- **Good**
  ```ts
  const { onLoaded } = useScript('https://www.googletagmanager.com/gtag/js', {
    trigger: 'onNuxtReady',   // or a consent / interaction trigger
  })
  ```
- **Auto-fix** Convert to `useScript` with `onNuxtReady`/idle/interaction trigger. **CWV** TBT ↓↓, INP ↓. **Related** `tp-idle-callback`, `tp-preconnect`.

### tp-preconnect
- **Priority** Medium · **Impact** LCP · **Tier** static
- **Detect** A required cross-origin (fonts, image host, API) used for a critical resource without a `preconnect` hint.
- **Why** Preconnect warms DNS+TLS for the origin before the resource is requested.
- **Good** `useHead({ link: [{ rel: 'preconnect', href: 'https://api.example.com', crossorigin: '' }] })` — only for origins on the critical path; don't over-preconnect.
- **Auto-fix** Add `preconnect` for critical origins. **CWV** LCP ↓. **Related** `media-no-cdn-images`, `font-self-host`.

### tp-idle-callback
- **Priority** Low · **Impact** TBT/INP · **Tier** static
- **Detect** Non-urgent telemetry / analytics work running synchronously after load instead of in idle time.
- **Good** Defer with `requestIdleCallback(() => trackStuff())` (or `useScript` idle trigger). **CWV** INP ↓. **Related** `tp-use-script`.
