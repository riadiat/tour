# Reactivity (`reactive-`) · Rendering Perf (`render-`)

These govern runtime CPU and INP — the cost of *updates*, not the initial load.

---

## reactive- — Reactivity (High)

### reactive-shallow-state
- **Priority** High · **Impact** INP/CPU · **Tier** static
- **Detect** `ref()`/`reactive()` wrapping a large array, map, chart/editor instance, or deeply nested immutable dataset that is replaced wholesale, not mutated field-by-field.
- **Why** `ref`/`reactive` deeply proxy every nested property — O(n) on assignment and on access. `shallowRef`/`shallowReactive` proxy only the top level.
- **Bad** `const rows = ref(tenThousandRowArray)`
- **Good** `const rows = shallowRef(tenThousandRowArray)` (call `triggerRef(rows)` if you mutate in place).
- **Auto-fix** Convert to `shallowRef`/`shallowReactive`; use `triggerRef` for in-place updates. **CWV** INP ↓↓. **Related** `reactive-mark-raw`, `reactive-deep-watch-cost`.

### reactive-mark-raw
- **Priority** Medium · **Impact** INP/CPU · **Tier** static
- **Detect** A class instance / non-plain object that never needs reactivity (map instance, chart instance, 3rd-party SDK object, large config) stored in reactive state without `markRaw`.
- **Why** Proxying complex external objects wastes CPU and can break the library; `markRaw` opts the object out of reactivity permanently.
- **Bad** `const state = reactive({ map: new mapboxgl.Map(opts) })`
- **Good** `const state = reactive({ map: markRaw(new mapboxgl.Map(opts)) })`
- **Auto-fix** Wrap the non-reactive instance in `markRaw`. **CWV** INP ↓. **Related** `reactive-shallow-state`.

### reactive-prefer-computed
- **Priority** High · **Impact** correctness/CPU · **Tier** static
- **Detect** A `watch`/`watchEffect` whose only job is to assign a derived value to another `ref` ("derived state written inside a watch").
- **Why** `computed` is cached, declarative, and can't desync; manual watch-and-assign re-runs on unrelated changes and risks stale/loop bugs.
- **Bad**
  ```ts
  const full = ref('')
  watch([first, last], () => { full.value = `${first.value} ${last.value}` })
  ```
- **Good** `const full = computed(() => `${first.value} ${last.value}`)`
- **Auto-fix** Replace watch-assign with `computed`. **CWV** INP ↓. **Related** `reactive-deep-watch-cost`, `reactive-watcheffect-scope`.

### reactive-deep-watch-cost
- **Priority** Medium · **Impact** INP/CPU · **Tier** static
- **Detect** `watch(source, cb, { deep: true })` on a large object/array when only a few fields are observed, or a deep watch on a `shallowRef`.
- **Why** Deep watch traverses the whole structure on every change to detect diffs — expensive on big data. It is **not** wrong for genuinely nested objects you must observe; it's wrong when you only read shallow fields.
- **Bad** `watch(bigState, handle, { deep: true })` (only `bigState.status` matters)
- **Good** `watch(() => bigState.status, handle)` (watch a getter / computed projection) or `shallowRef` + `triggerRef`.
- **Auto-fix** Replace deep watch with a getter watching the specific path. **CWV** INP ↓. **Related** `reactive-shallow-state`.

### reactive-toref-destructure
- **Priority** Medium · **Impact** correctness · **Tier** static
- **Detect** Destructuring a `reactive()` object or `props` (`const { x } = reactive(obj)` / `const { count } = props`) — loses reactivity.
- **Why** Plain destructure copies the value at that instant; updates won't propagate.
- **Bad** `const { count } = props` (then `count` never updates)
- **Good** `const { count } = toRefs(props)` or `const count = toRef(props, 'count')`.
- **Auto-fix** Wrap in `toRefs`/`toRef`. **Related** `reactive-prefer-computed`.

### reactive-watcheffect-scope
- **Priority** Low · **Impact** correctness/CPU · **Tier** static
- **Detect** `watchEffect` that reads many refs but should react to one (over-tracking), or that has side effects needing cleanup without `onCleanup`.
- **Why** `watchEffect` tracks every reactive read → re-runs more than intended; prefer explicit `watch(source)` when the dependency set is known.
- **Good** Use `watch(specificSource, cb)` for known deps; use `watchEffect((onCleanup) => { ...; onCleanup(stop) })` for setup/teardown effects. **Related** `reactive-prefer-computed`.

### reactive-readonly-expose
- **Priority** Low · **Impact** maintainability · **Tier** review
- **Detect** A composable returning a mutable `ref`/`reactive` for state that callers should not mutate.
- **Fix** Return `readonly(state)` + explicit mutator functions. **Tier review.** **Related** `state-ssr-safe`.

---

## render- — Rendering Perf (High)

### render-vif-vshow
- **Priority** Medium · **Impact** INP/memory · **Tier** review
- **Detect** `v-show` on a heavy/rarely-shown subtree, or `v-if` on a cheap element toggled very frequently.
- **Why** `v-show` keeps the subtree **mounted + hydrated** (memory + initial cost) but toggles `display`; `v-if` unmounts (cheap memory, re-create cost). Choose by *toggle frequency* **and** *subtree cost*: frequent + cheap → `v-show`; rare + heavy → `v-if`.
- **Bad** `<HeavyDashboard v-show="open" />` (heavy, rarely opened — pays full mount+hydrate always)
- **Good** `<HeavyDashboard v-if="open" />` ; conversely `<div v-show="isActive">` for a cheap, frequently toggled element.
- **Auto-fix** Flag the mismatch with both dimensions stated. **Tier review** (needs cost judgment). **CWV** INP/memory. **Related** `bundle-lazy-hydrate`.

### render-virtualize-lists
- **Priority** High · **Impact** INP/memory · **Tier** static
- **Detect** A `v-for` rendering hundreds+ of rows/cards into the DOM at once (no windowing).
- **Why** Thousands of DOM nodes blow up memory, layout, and INP. Virtual scrolling renders only visible rows.
- **Bad** `<div v-for="row in 5000rows" :key="row.id">…</div>`
- **Good** `<v-virtual-scroll :items="rows" :item-height="56"><template #default="{ item }">…</template></v-virtual-scroll>` (Vuetify) or `vue-virtual-scroller`.
- **Auto-fix** Replace the raw `v-for` with a virtual-scroll component. Pair with `data-pagination`. **CWV** INP ↓↓, memory ↓. **Related** `data-pagination`, `render-content-visibility`.

### render-key-stability
- **Priority** High · **Impact** INP/correctness · **Tier** static
- **Detect** `v-for` with `:key="index"` (or no key) where the list reorders/filters/inserts.
- **Why** Index keys make Vue patch the wrong nodes on reorder → wasted DOM ops + state bleeding between rows.
- **Bad** `<li v-for="(it, i) in items" :key="i">`
- **Good** `<li v-for="it in items" :key="it.id">`
- **Auto-fix** Replace index key with a stable unique id. **CWV** INP ↓. **Related** `render-virtualize-lists`.

### render-v-memo
- **Priority** Low · **Impact** INP · **Tier** review
- **Detect** A large `v-for` where each item re-renders on parent updates despite unchanged inputs.
- **Why** `v-memo="[dep]"` skips re-rendering a subtree when deps are unchanged — meaningful only in big lists.
- **Good** `<div v-for="it in items" :key="it.id" v-memo="[it.selected]">`
- **Auto-fix** Add `v-memo` with the minimal dep array. Over-use hurts; **Tier review.** **CWV** INP ↓. **Related** `render-virtualize-lists`.

### render-no-inline-literal
- **Priority** Medium · **Impact** INP · **Tier** static
- **Detect** Inline object/array/arrow-function literals passed as props in templates (`:style="{...}"`, `:items="[...]"`, `@click="() => ..."` inside a hot `v-for`).
- **Why** A new reference every render forces child components to re-render even when data is unchanged.
- **Bad** `<Child :config="{ a: 1 }" :onPick="() => pick(it)" />` (new refs each render)
- **Good** Hoist to a `computed`/`const`/named method: `<Child :config="cfg" @pick="pick" />`
- **Auto-fix** Extract literals to `computed`/constants/named handlers. **CWV** INP ↓. **Related** `render-v-memo`.

### render-content-visibility
- **Priority** Low · **Impact** rendering/INP · **Tier** static
- **Detect** Long stacks of off-screen complex sections rendered eagerly without `content-visibility`.
- **Why** `content-visibility: auto` skips rendering off-screen content until near the viewport. **Must** pair with `contain-intrinsic-size` or it causes CLS / scrollbar jump.
- **Bad** `.section { /* nothing */ }` (10 heavy sections all rendered)
- **Good** `.section { content-visibility: auto; contain-intrinsic-size: auto 600px; }`
- **Auto-fix** Add both properties together. **CWV** rendering cost ↓ (CLS neutral if intrinsic-size set). **Related** `render-virtualize-lists`.

### render-v-once
- **Priority** Low · **Impact** INP · **Tier** static
- **Detect** Genuinely static, never-changing markup re-evaluated on every parent render.
- **Why** `v-once` renders the subtree once and caches it.
- **Good** `<footer v-once>…static legal text…</footer>`
- **Auto-fix** Add `v-once` to provably static subtrees (prefer `hydra-islands`/`hydrate-never` for whole static components). **CWV** INP ↓. **Related** `hydra-islands`.
