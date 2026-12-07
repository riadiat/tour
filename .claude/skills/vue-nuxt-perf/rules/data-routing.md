# Data Fetching (`data-`) · Rendering Strategy / routeRules (`route-`)

---

## data- — Data Fetching (High)

### data-server-fetch
- **Priority** High · **Impact** TTFB/TBT/correctness · **Tier** static
- **Detect** `onMounted(() => fetch(...))` / `axios` in `setup` for data needed at first paint, instead of `useAsyncData`/`useFetch`.
- **Why** Client-side fetch on mount delays content, causes a loading flash, and skips SSR/SEO. `useAsyncData`/`useFetch` run on the server, render data into HTML, and dedupe.
- **Bad**
  ```ts
  const items = ref([])
  onMounted(async () => { items.value = await $fetch('/api/items') })
  ```
- **Good**
  ```ts
  const { data: items } = await useFetch('/api/items')
  ```
- **Auto-fix** Convert to `useFetch`/`useAsyncData`. Use `useLazyFetch` if it must not block navigation (`data-lazy-nav`). **CWV** LCP ↓, TTFB-content ↓. **Related** `data-fetch-key`, `data-parallel`.

### data-parallel
- **Priority** High · **Impact** TTFB · **Tier** static
- **Detect** Sequential `await useFetch(a); await useFetch(b)` for **independent** resources.
- **Why** Serial awaits sum the latencies; independent fetches should run concurrently.
- **Bad** `const a = await useFetch('/a'); const b = await useFetch('/b')`
- **Good** `const [a, b] = await Promise.all([useFetch('/a'), useFetch('/b')])` (or a single `useAsyncData` returning both).
- **Auto-fix** Wrap independent awaits in `Promise.all`. **CWV** TTFB ↓. **Related** `data-no-n-plus-1`.

### data-fetch-key
- **Priority** High · **Impact** correctness · **Tier** static
- **Detect** `useAsyncData`/`useFetch` whose result varies by a param (route id, query) but uses a constant/auto key, or two calls sharing a key.
- **Why** Nuxt caches by key; a non-param key returns stale data for a different param; collisions cross-contaminate.
- **Bad** `useAsyncData('post', () => $fetch(`/posts/${id}`))` (same key for every id)
- **Good** `useAsyncData(() => `post-${id.value}`, () => $fetch(`/posts/${id.value}`), { watch: [id] })`
- **Auto-fix** Make the key include the varying param; add `watch`. **Related** `state-use-state-key`.

### data-pick-transform
- **Priority** Medium · **Impact** payload/CLS · **Tier** static
- **Detect** A large API response stored whole in `useAsyncData`/`useFetch` when the component uses a few fields.
- **Why** The full response is serialized into the `__NUXT__` payload (HTML weight + parse cost). `pick`/`transform` shrink it.
- **Bad** `const { data } = await useFetch('/api/user')` (huge object, 3 fields used)
- **Good** `const { data } = await useFetch('/api/user', { pick: ['id','name','avatar'] })` or `{ transform: u => ({ id:u.id, name:u.name }) }`
- **Auto-fix** Add `pick`/`transform` for the used fields. **CWV** LCP ↓ (smaller payload). **Related** `data-payload`, `state-no-sensitive-payload`.

### data-lazy-nav
- **Priority** Medium · **Impact** INP/nav · **Tier** static
- **Detect** A blocking `await useFetch` for non-critical, below-fold data that delays route transition.
- **Why** Blocking fetches stall navigation; `useLazyFetch`/`useLazyAsyncData` navigate immediately and stream data in.
- **Bad** `const { data } = await useFetch('/api/recommendations')` (blocks nav)
- **Good** `const { data, pending } = await useLazyFetch('/api/recommendations')` + a skeleton while `pending`.
- **Auto-fix** Convert non-critical blocking fetch to lazy variant; add pending state. **CWV** INP/nav ↓. **Related** `data-server-fetch`.

### data-dedup
- **Priority** Medium · **Impact** network · **Tier** static
- **Detect** Multiple components independently fetching the same endpoint with different keys / raw `$fetch`.
- **Why** Identical concurrent requests waste bandwidth; shared keys dedupe automatically.
- **Good** Share one `useAsyncData(key)` (or a composable wrapping it) so callers reuse the in-flight/cached result; `getCachedData` for client-nav reuse.
- **Auto-fix** Extract to a shared composable with a stable key. **Related** `data-fetch-key`, `nuxt-composables`.

### data-abort-requests
- **Priority** Medium · **Impact** memory/network · **Tier** static
- **Detect** A manual `$fetch`/`XMLHttpRequest` started in a component with no `AbortController` cancellation on unmount/route change.
- **Why** Stale in-flight requests resolve into unmounted components → wasted work, possible state writes to dead components.
- **Good**
  ```ts
  const ctrl = new AbortController()
  $fetch('/api/x', { signal: ctrl.signal })
  onScopeDispose(() => ctrl.abort())
  ```
  (`useFetch`/`useAsyncData` handle this automatically.) **Related** `leak-uncleaned-listener`.

### data-pagination
- **Priority** Medium · **Impact** payload/INP · **Tier** review
- **Detect** An endpoint returning an unbounded list rendered in full (no limit/offset/cursor).
- **Why** Downloading + rendering thousands of rows kills payload, memory, and INP.
- **Fix** Enforce server-side `limit`/`offset` or cursor pagination; pair with `render-virtualize-lists`. **Tier review** (needs API support). **Related** `render-virtualize-lists`.

### data-no-n-plus-1
- **Priority** High · **Impact** TTFB · **Tier** static
- **Detect** A `useFetch`/`$fetch` **inside** a `v-for` or a `.map(() => $fetch(...))` per item.
- **Why** N requests per render explode latency and server load.
- **Bad** `items.map(i => useFetch(`/api/detail/${i.id}`))`
- **Good** A single batch endpoint (`/api/details?ids=...`) fetched once, then matched client-side.
- **Auto-fix** Hoist to one batched request. **CWV** TTFB ↓↓. **Related** `data-parallel`.

---

## route- — Rendering Strategy (High)

Configured in `nuxt.config.ts` `routeRules` (and Nitro). Pick the cheapest correct mode per route.

### route-ssr-default
- **Priority** High · **Impact** TTFB/SEO · **Tier** review
- **Detect** A globally `ssr: false` SPA where pages need SEO/first-paint content, or per-route SSR disabled without cause.
- **Why** SSR delivers content + meta in the first HTML; SPA-only delays content and hurts SEO/LCP.
- **Fix** Keep SSR on for content/marketing routes; reserve `ssr: false` for authenticated app shells where SEO is irrelevant. **Tier review.** **Related** `route-prerender`.

### route-prerender
- **Priority** High · **Impact** TTFB · **Tier** static
- **Detect** Fully static pages (about, terms, marketing) rendered on every request instead of prerendered.
- **Why** Prerendering serves static HTML with ~0 server time.
- **Good** `routeRules: { '/about': { prerender: true } }` (or `nitro.prerender.routes`).
- **Auto-fix** Add `prerender: true` for static routes. **CWV** TTFB ↓↓. **Related** `route-isr`, `route-swr`.

### route-isr
- **Priority** High · **Impact** TTFB · **Tier** static
- **Detect** Semi-static pages (blog, product, landing) re-rendered on every hit.
- **Why** ISR serves cached HTML and regenerates on an interval — near-static speed with fresh-ish content.
- **Good** `routeRules: { '/blog/**': { isr: 3600 } }` (revalidate hourly) or `{ isr: true }` (cache until next deploy).
- **Auto-fix** Add `isr` with a sensible TTL. **CWV** TTFB ↓↓. **Related** `route-swr`, `route-prerender`.

### route-swr
- **Priority** Medium · **Impact** TTFB · **Tier** static
- **Detect** Dynamic-but-cacheable routes recomputed every request where slightly stale is acceptable.
- **Why** `swr` serves cached HTML instantly while revalidating in the background.
- **Good** `routeRules: { '/feed': { swr: 600 } }`.
- **Auto-fix** Add `swr` TTL. **CWV** TTFB ↓. **Related** `route-isr`.

### route-no-cache-html-auth
- **Priority** High · **Impact** correctness/security · **Tier** review (repo house rule)
- **Detect** A `Cache-Control` / `isr` / `swr` / immutable header applied to `/` or other HTML routes whose content varies by auth cookie.
- **Why** Caching auth-varying HTML serves one user's page to another. HTML routes must stay dynamic; only static assets get year-long immutable caching.
- **Fix** Remove caching from auth-varying HTML routes; keep `nitro.routeRules` immutable caching scoped to `/_nuxt/**`, `/images/**`, etc. **Tier review.** **Related** `build-compress`.

### route-redirect-headers
- **Priority** Low · **Impact** correctness/SEO · **Tier** static
- **Detect** Redirects done in client middleware/`onMounted` instead of `routeRules` redirects, or custom headers/security headers set ad hoc.
- **Why** `routeRules` redirects happen at the edge (faster, SEO-correct); centralizes headers (CSP, HSTS).
- **Good** `routeRules: { '/old': { redirect: '/new' }, '/**': { headers: { 'X-Frame-Options': 'DENY' } } }`.
- **Auto-fix** Move static redirects/headers into `routeRules`. **Related** `sec-public-config`.

### route-nitro-storage
- **Priority** Low · **Impact** TTFB · **Tier** review
- **Detect** Expensive server computations / API aggregations recomputed per request with no Nitro cache layer.
- **Why** `defineCachedEventHandler` / `cachedFunction` / Nitro storage cache expensive server work.
- **Fix** Wrap costly server routes in `defineCachedEventHandler({ maxAge })` or use `nitro.storage`. **Tier review.** **Related** `route-isr`, `build-compress`.
