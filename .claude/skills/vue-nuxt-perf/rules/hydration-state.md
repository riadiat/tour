# Hydration Correctness (`hydra-`) · SSR-safe State (`state-`)

These are the #1 production failure modes in Nuxt: not slowness, but server/client
divergence that blanks the page, double-renders, or leaks data across requests.

---

## hydra- — Hydration Correctness (Critical)

### hydra-nondeterministic
- **Priority** Critical · **Impact** correctness/CLS · **Tier** static
- **Detect** `Date.now()`, `new Date()`, `Math.random()`, `performance.now()`, `toLocaleString()`/`toLocaleTimeString()`, or `crypto.randomUUID()` whose result is rendered into the template without an `import.meta.client` guard / `<ClientOnly>`.
- **Why** Server and client compute different values → hydration mismatch warning, node patch, visible fl/re-layout.
- **Bad**
  ```vue
  <span>{{ new Date().toLocaleTimeString() }}</span>
  ```
- **Good**
  ```vue
  <ClientOnly><span>{{ now }}</span></ClientOnly>
  <script setup>
  const now = ref('')
  onMounted(() => { now.value = new Date().toLocaleTimeString() })
  </script>
  ```
- **Auto-fix** Move computation into `onMounted` ref, or wrap the node in `<ClientOnly>`. **CWV** prevents re-render + JS error. **Related** `hydra-client-branch`, `state-ssr-safe`.

### hydra-client-branch
- **Priority** Critical · **Impact** correctness · **Tier** static
- **Detect** Template output that differs by `import.meta.client`/`process.client`, `window`/screen width, or `localStorage` read during initial render.
- **Why** First client render must match server HTML; branching on client-only state produces mismatched trees.
- **Bad** `<div v-if="import.meta.client && isMobile">…</div>` (server renders the other branch)
- **Good** Render a stable shell server-side; reveal client-conditional UI after mount, or use `<ClientOnly>` with a matching fallback slot.
- **Auto-fix** Wrap divergent subtree in `<ClientOnly>` with a `#fallback`, or defer the branch to `onMounted`. **CWV** correctness. **Related** `hydra-client-only`.

### hydra-no-top-level-window
- **Priority** Critical · **Impact** correctness (SSR crash) · **Tier** static
- **Detect** `window`, `document`, `navigator`, `localStorage` accessed at the top level of `<script setup>` (runs during SSR).
- **Why** These are undefined on the server → 500 / blank SSR.
- **Bad**
  ```ts
  const width = window.innerWidth   // crashes on server
  ```
- **Good**
  ```ts
  const width = ref(0)
  onMounted(() => { width.value = window.innerWidth })
  ```
- **Auto-fix** Move access into `onMounted`/`onBeforeMount`, or guard with `if (import.meta.client)`. **Related** `hydra-client-only`.

### hydra-client-only
- **Priority** High · **Impact** correctness · **Tier** static
- **Detect** A component from a browser-only library (charts, maps, editors, anything touching `window` internally) rendered without `<ClientOnly>`.
- **Why** Such components can't render on the server; wrapping prevents SSR errors and mismatch.
- **Bad** `<ApexChart :options="o" />`
- **Good** `<ClientOnly><ApexChart :options="o" /><template #fallback><v-skeleton-loader type="image"/></template></ClientOnly>`
- **Auto-fix** Wrap in `<ClientOnly>` and add a sized fallback to avoid CLS. **CWV** correctness + CLS ↓. **Related** `hydra-islands`, `media-explicit-dimensions`.

### hydra-valid-html
- **Priority** Medium · **Impact** correctness · **Tier** static
- **Detect** Invalid nesting that the browser auto-corrects: `<div>`/`<p>` inside `<p>`, block inside `<a>` improperly, `<td>` outside `<tr>`, hydrating mismatched tags.
- **Why** The browser fixes invalid HTML before Vue hydrates → server tree ≠ corrected DOM → mismatch.
- **Bad** `<p>{{ text }}<div>{{ more }}</div></p>`
- **Good** `<div><p>{{ text }}</p><div>{{ more }}</div></div>`
- **Auto-fix** Correct the nesting to valid HTML. **Related** `hydra-nondeterministic`.

### hydra-islands
- **Priority** Medium · **Impact** TBT/hydration cost · **Tier** static
- **Detect** A large, fully-static, non-interactive block (legal text, rendered markdown, marketing copy) hydrated as a normal client component.
- **Why** Hydrating static markup wastes main-thread time. Nuxt Server Components (`.server.vue`) / `hydrate-never` skip client JS entirely.
- **Bad** `<TermsBody />` (static, but ships + hydrates JS)
- **Good** `TermsBody.server.vue` (island, zero client JS) **or** `<LazyTermsBody hydrate-never />`.
- **Auto-fix** Rename to `*.server.vue` when there is no interactivity, or add `hydrate-never`. **CWV** TBT ↓, INP ↓. **Related** `bundle-lazy-hydrate`.

---

## state- — SSR-safe State (High)

### state-ssr-safe
- **Priority** High · **Impact** correctness (cross-request leak) · **Tier** static
- **Detect** A module-scope `ref()`/`reactive()` declared **outside** a function/composable and mutated, used for shared state.
- **Why** On the server, module scope is shared across all requests → one user's data leaks to another. `useState` (and Pinia stores) are per-request.
- **Bad**
  ```ts
  // store.ts (module scope) — SHARED ACROSS REQUESTS on server
  export const user = ref(null)
  ```
- **Good**
  ```ts
  export const useUser = () => useState('user', () => null)
  ```
- **Auto-fix** Convert module-scope ref → `useState(key, init)` composable, or a Pinia store. **Related** `state-use-state-key`, `state-pinia-setup-store`.

### state-use-state-key
- **Priority** Medium · **Impact** correctness · **Tier** static
- **Detect** `useState()` called without a stable unique key, or two different states sharing the same key string.
- **Why** `useState` keys are global; duplicates collide and overwrite; missing keys can collide by call-site hash.
- **Bad** `const a = useState(() => 1); const b = useState(() => 2)` (no keys)
- **Good** `const a = useState('counter-a', () => 1); const b = useState('counter-b', () => 2)`
- **Auto-fix** Add a unique namespaced key. **Related** `data-fetch-key`.

### state-pinia-setup-store
- **Priority** Low · **Impact** maintainability/SSR · **Tier** review
- **Detect** Pinia store reading `window`/`localStorage` at definition time, or an options store where a setup store would be clearer for composable reuse.
- **Why** Stores instantiate during SSR; touching browser APIs at setup breaks server render. Setup stores compose with other composables cleanly.
- **Fix** Guard browser access with `import.meta.client`/`onMounted`; prefer `defineStore('x', () => { ... })` setup syntax. **Tier review.** **Related** `hydra-no-top-level-window`.

### state-no-sensitive-payload
- **Priority** High · **Impact** security · **Tier** review
- **Detect** Server-fetched secrets/PII (tokens, full user records, internal IDs) stored in `useState`/Pinia/`useAsyncData` and thus serialized into `__NUXT__` payload sent to the browser.
- **Why** Anything in client-reachable state is embedded in the HTML payload and visible to the user.
- **Bad** `const cfg = useState('cfg', () => ({ stripeSecret: useRuntimeConfig().stripeSecret }))`
- **Good** Keep secrets in server-only `runtimeConfig`; expose only what the client needs via a server route. Use `useAsyncData(..., { pick: ['safeFields'] })`.
- **Auto-fix** Flag for human (security); suggest `pick`/server route. **Tier review.** **Related** `sec-public-config`, `data-pick-transform`.
