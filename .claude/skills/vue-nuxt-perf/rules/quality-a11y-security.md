# Accessibility (`a11y-`) · Security (`sec-`) · Memory & Lifecycle (`leak-`) · TypeScript (`ts-`)

---

## a11y- — Accessibility (High)

### a11y-img-alt
- **Priority** High · **Impact** a11y/Lighthouse · **Tier** static
- **Detect** `<img>`/`<NuxtImg>` with no `alt`.
- **Why** Screen readers can't describe imageless content; Lighthouse a11y penalizes it.
- **Bad** `<NuxtImg src="/team.webp" />`
- **Good** Informative: `<NuxtImg src="/team.webp" alt="فريق رياديات" />`. Decorative: `alt=""`.
- **Auto-fix** Add `alt` (empty for decorative). **Related** `media-modern-format`.

### a11y-form-labels
- **Priority** High · **Impact** a11y · **Tier** static
- **Detect** `<input>`/`<select>`/`<textarea>` (or a Vuetify field without `label`) lacking an associated `<label for>`/`aria-label`/`aria-labelledby`.
- **Why** Unlabeled fields are unusable with assistive tech and fail Lighthouse.
- **Bad** `<input v-model="email" type="email" />`
- **Good** `<label for="email">البريد</label><input id="email" v-model="email" type="email" />` or `:aria-label`. (Vuetify: pass `label`.)
- **Auto-fix** Add a label association. **Related** `a11y-semantic-interactive`.

### a11y-semantic-interactive
- **Priority** High · **Impact** a11y/keyboard · **Tier** static
- **Detect** `@click` on a non-interactive element (`<div>`, `<span>`) with no `role`/`tabindex`/keydown handler.
- **Why** Div-buttons aren't keyboard-focusable or announced as actionable.
- **Bad** `<div @click="submit">إرسال</div>`
- **Good** `<button type="button" @click="submit">إرسال</button>` (or Vuetify `<v-btn>`).
- **Auto-fix** Replace with `<button>`/`<v-btn>`, or add `role="button" tabindex="0" @keydown.enter/space`. **Related** `a11y-focus-visible`.

### a11y-focus-visible
- **Priority** Medium · **Impact** a11y/keyboard · **Tier** static
- **Detect** `outline: none` / `:focus { outline: 0 }` with no `:focus-visible` replacement.
- **Why** Removing focus rings strands keyboard users.
- **Good** Keep a visible `:focus-visible { outline: 2px solid … }`.
- **Auto-fix** Restore a `:focus-visible` style. **Related** `a11y-semantic-interactive`.

### a11y-aria-roles
- **Priority** Medium · **Impact** a11y · **Tier** static
- **Detect** Custom widgets (tabs, accordions, modals, menus) without required ARIA (`role`, `aria-expanded`, `aria-controls`, `aria-modal`), or icon-only buttons without `aria-label`.
- **Why** Custom interactive patterns are silent to screen readers without ARIA.
- **Bad** `<v-btn icon><v-icon>mdi-close</v-icon></v-btn>` (no accessible name)
- **Good** `<v-btn icon aria-label="إغلاق"><v-icon>mdi-close</v-icon></v-btn>`
- **Auto-fix** Add the missing ARIA / `aria-label`. **Related** `a11y-form-labels`.

### a11y-lang-dir
- **Priority** Medium · **Impact** a11y/SEO · **Tier** static (repo: RTL Arabic)
- **Detect** Missing `lang`/`dir` on `<html>` (or page root), or content that flips RTL layout incorrectly.
- **Why** Screen readers and bidi rendering need correct `lang="ar" dir="rtl"`.
- **Good** `useHead({ htmlAttrs: { lang: 'ar', dir: 'rtl' } })` and `dir="rtl"` on page roots. Preserve Figma's visual order — don't reorder for Latin habits.
- **Auto-fix** Set `lang`/`dir`. **Related** `seo-meta`.

### a11y-heading-order
- **Priority** Low · **Impact** a11y/SEO (Lighthouse audit `heading-order`) · **Tier** static
- **Detect** Assemble the **whole page's** heading outline, not one file's. A page skips a level (`h2` → `h4`) or has ≠1 `<h1>` — but the headings are spread across auto-imported child components, so a per-file grep misses it. This repo's home page failed exactly here: `h1` in `HomeHero`, `h2` inside `AppHeading`, `h4` in `HomeFeatures` — three files, one broken outline.
- **Procedure** (page-level, source-static):
  1. Start at the `app/pages/**/*.vue` (or layout). List child components in **template source order** — the `Lazy` prefix / `hydrate-on-visible` do **not** change source order.
  2. For each child, resolve the heading level(s) it emits: grep `<h[1-6]` in that component. For **wrapper components that render a heading from a prop** (level not visible at the call site), use the wrapper map below.
  3. Flatten to one ordered list of levels. Flag any step that jumps **down by >1** (going shallower any amount is fine), plus zero or multiple `<h1>`.
- **Wrapper map (repo-specific — extend as needed):** `AppHeading` → `<h2>`; every `*Hero.vue` title → `<h1>`. A shared wrapper emits a fixed level that the page file never shows, so it must be looked up, not grepped.
- **Interactive labels are not headings.** Tab/chip/filter text styled like a heading but living inside a `role="button"`/clickable element must be a `<span>`, not `<hN>` — otherwise it pollutes the outline and forces a skip. (HomeServices' service tabs were `<h5>` → now `<span class="services-type-label">`.)
- **Why** Heading hierarchy is the screen-reader document outline; skips break "navigate by heading."
- **Bad** Page: `HomeHero`=`h1` → `AppHeading`=`h2` → `HomeFeatures` card `<h4>` (skips `h3`); service tab `<h5>` inside a `role="button"`.
- **Good** Feature card `<h3>` (h2→h3); tab label `<span>`; one `<h1>` per page (the hero), section wrappers at `h2`, sub-items `h3`.
- **Auto-fix** Renumber the offending `<hN>` to (previous level + 1) and demote pseudo-heading interactive labels to `<span>` (move the styles to a class). Verify by re-assembling the outline. **Related** `seo-meta`.

---

## sec- — Security / Client Trust Boundary (Critical)

> Security rules are **flag-first** — never silently auto-apply.

### sec-no-raw-html
- **Priority** Critical · **Impact** XSS · **Tier** review (static detect)
- **Detect** `v-html` bound to anything not a compile-time constant (API data, user input, route params).
- **Why** `v-html` injects unsanitized markup → stored/reflected XSS.
- **Bad** `<div v-html="comment.body" />`
- **Good** Render as text (`{{ comment.body }}`), or sanitize: `v-html="sanitize(comment.body)"` with DOMPurify on trusted, sanitized HTML only.
- **Action** **Flag for human**; suggest text interpolation or DOMPurify. **Related** `sec-validate-fetch-url`.

### sec-public-config
- **Priority** Critical · **Impact** secret leak · **Tier** review (static detect)
- **Detect** Secrets/API keys/tokens assigned under `runtimeConfig.public`, or private config read in client-side code.
- **Why** `runtimeConfig.public` is shipped to the browser; private config must stay server-only.
- **Bad** `runtimeConfig: { public: { stripeSecret: '...' } }`
- **Good** `runtimeConfig: { stripeSecret: '...' /* server only */, public: { apiBase: '...' } }`; use the secret only in server routes.
- **Action** **Flag for human**; move to server-only config. **Related** `state-no-sensitive-payload`.

### sec-external-link-rel
- **Priority** Medium · **Impact** tab-nabbing · **Tier** static
- **Detect** `<a target="_blank">` without `rel="noopener noreferrer"`.
- **Why** Opened pages can access `window.opener` → phishing/tab-nabbing.
- **Bad** `<a href="https://x.com" target="_blank">`
- **Good** `<a href="https://x.com" target="_blank" rel="noopener noreferrer">`
- **Auto-fix** Add `rel="noopener noreferrer"` (this one is safe to auto-apply). **Related** `route-redirect-headers`.

### sec-validate-fetch-url
- **Priority** High · **Impact** SSRF/open-redirect · **Tier** review
- **Detect** `useFetch`/`$fetch`/`navigateTo` with a URL built from unvalidated user input / route query.
- **Why** Unvalidated URLs enable SSRF (server) and open redirects (client).
- **Fix** Allowlist hosts/paths; validate before fetch/redirect. **Action** **Flag for human.** **Related** `sec-no-raw-html`.

### sec-no-eval
- **Priority** High · **Impact** code injection · **Tier** static
- **Detect** `eval`, `new Function(str)`, `setTimeout("string")` with dynamic content.
- **Why** Executes arbitrary strings as code; blocks strict CSP.
- **Action** **Flag for human**; replace with explicit logic. **Related** `sec-public-config`.

---

## leak- — Memory & Lifecycle (Medium)

### leak-uncleaned-listener
- **Priority** Medium · **Impact** memory/INP · **Tier** static
- **Detect** `addEventListener`/`window.on...` added in `setup`/`onMounted` with no matching `removeEventListener` in `onUnmounted`/`onScopeDispose`.
- **Why** Listeners on `window`/`document` outlive the component → leak + duplicate handlers on re-mount.
- **Bad** `onMounted(() => window.addEventListener('resize', onResize))`
- **Good**
  ```ts
  onMounted(() => window.addEventListener('resize', onResize))
  onScopeDispose(() => window.removeEventListener('resize', onResize))
  ```
  (Or use VueUse `useEventListener`, which auto-cleans.) **Auto-fix** Add the cleanup. **Related** `leak-uncleaned-timer`, `leak-uncleaned-observer`.

### leak-uncleaned-timer
- **Priority** Medium · **Impact** memory · **Tier** static
- **Detect** `setInterval`/`setTimeout` (recurring) with no `clearInterval`/`clearTimeout` on unmount.
- **Why** Timers keep firing into dead components, holding references.
- **Good** Store the id; `onScopeDispose(() => clearInterval(id))` (or VueUse `useIntervalFn`). **Auto-fix** Add cleanup. **Related** `leak-uncleaned-listener`.

### leak-uncleaned-observer
- **Priority** Medium · **Impact** memory · **Tier** static
- **Detect** `new IntersectionObserver`/`ResizeObserver`/`MutationObserver` without `.disconnect()` on unmount.
- **Why** Observers retain their target nodes and callbacks.
- **Good** `onScopeDispose(() => observer.disconnect())` (or VueUse `useIntersectionObserver`/`useResizeObserver`). **Auto-fix** Add disconnect. **Related** `leak-uncleaned-listener`.

### leak-watch-stop
- **Priority** Low · **Impact** memory · **Tier** static
- **Detect** A `watch`/`watchEffect`/`$subscribe` created **outside** the component scope (e.g. inside a callback or a singleton) without capturing and calling its stop handle.
- **Why** Watchers created outside the active effect scope aren't auto-disposed.
- **Good** `const stop = watch(...); onScopeDispose(stop)`. **Auto-fix** Capture and dispose. **Related** `leak-uncleaned-timer`.

### leak-keepalive-bounded
- **Priority** Low · **Impact** memory · **Tier** review
- **Detect** `<KeepAlive>` wrapping many heavy routes/components with no `:max`.
- **Why** Unbounded `<KeepAlive>` caches every visited heavy view in memory.
- **Fix** Set `:max="N"` or include/exclude; don't keep-alive heavy trees needlessly. **Tier review.** **Related** `render-vif-vshow`.

---

## ts- — TypeScript Contracts (Medium)

### ts-typed-props
- **Priority** Medium · **Impact** safety · **Tier** compiler
- **Detect** Runtime `defineProps({...})` where a type-based generic is feasible, or `any`-typed props.
- **Why** Type-based props give compile-time checking + editor inference; runtime objects don't.
- **Bad** `defineProps({ id: { type: Number, required: true } })`
- **Good** `defineProps<{ id: number; title?: string }>()` (or `withDefaults(defineProps<...>(), {...})`).
- **Auto-fix** Convert to generic `defineProps<T>()`; verify with `vue-tsc`. **Related** `ts-typed-emits`.

### ts-typed-emits
- **Priority** Medium · **Impact** safety · **Tier** compiler
- **Detect** `defineEmits(['x'])` array form (untyped payloads) or `$emit` with no contract.
- **Good** `const emit = defineEmits<{ select: [id: number]; close: [] }>()`.
- **Auto-fix** Convert to typed `defineEmits<T>()`. **Related** `ts-typed-props`.

### ts-typed-fetch
- **Priority** Medium · **Impact** safety · **Tier** compiler
- **Detect** `useFetch('/api/x')` / `$fetch` whose result is used as `any`.
- **Good** `useFetch<User[]>('/api/users')` (or a typed `$fetch<User>`).
- **Auto-fix** Add the response generic. **Related** `data-pick-transform`.

### ts-no-any
- **Priority** Medium · **Impact** safety · **Tier** compiler
- **Detect** Explicit `any`, `as any`, or `// @ts-ignore` in `.vue`/`.ts`.
- **Why** `any` disables checking and propagates; `@ts-ignore` hides real errors.
- **Fix** Replace with the real type / `unknown` + narrowing / `@ts-expect-error` with reason. **Auto-fix** where the type is inferable. **Related** `ts-vue-tsc-clean`.

### ts-vue-tsc-clean
- **Priority** Low · **Impact** safety/CI · **Tier** compiler
- **Detect** `vue-tsc --noEmit` (or `nuxi typecheck`) reports errors.
- **Why** Type errors are the cheapest bugs to catch; CI should gate on a clean typecheck.
- **Fix** Resolve reported errors; wire `nuxi typecheck` into CI. **Verify** re-run the command → 0 errors. **Related** `budget-lighthouse-ci`.
