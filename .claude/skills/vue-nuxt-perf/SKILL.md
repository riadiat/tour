---
name: vue-nuxt-perf
description: Audits, reviews, generates, and refactors Vue 3 + Nuxt 3/4 code against detectable performance, hydration, accessibility, security, and Core Web Vitals rules. Each rule carries a detection signal, a canonical fix, and a verification tier.
version: 2.0.0
tags: ["vue", "nuxt", "performance", "hydration", "accessibility", "security", "core-web-vitals", "ssr"]
---

# /vue-nuxt-perf

Review, generate, or refactor Vue 3 / Nuxt 3/4 code against a rulebook where **every
rule is a (detection signal → canonical fix) pair with a declared verification tier.**
Use it for PR review, code generation, automated refactoring, and CWV/Lighthouse work.

This skill is Nuxt-first: when Nuxt ships a first-party answer (`<NuxtImg>`, `Lazy*` +
`hydrate-on-*`, `useScript`, `@nuxt/fonts`, `routeRules`), that is the rule; the
Vue-core mechanism is the escape hatch, noted per rule.

---

## When to Apply

Invoke when the user asks to:
- Build or review a Vue/Nuxt page, component, composable, or feature
- Review a pull request or refactor a page/section
- Improve Lighthouse scores or Core Web Vitals (LCP, CLS, INP, TBT)
- Reduce bundle size or diagnose slow loads / hydration errors
- Generate new Vue/Nuxt code that must be production-grade by default

When **generating** code, apply the rules pre-emptively (write the good example).
When **reviewing**, emit findings in the output contract below.

---

## Verification Tiers (decide auto-fix vs flag-only)

Every rule declares one tier. It governs how confidently the agent may act.

| Tier | Meaning | Agent action |
|---|---|---|
| `static` | Detectable by grep/AST on source | **Auto-fix** allowed; high confidence |
| `compiler` | Detectable by `vue-tsc` / ESLint | **Auto-fix** allowed; verify by re-running the compiler |
| `runtime` | Only confirmable by measuring (`nuxi analyze`, Lighthouse, RUM) | Propose change; **confirm by measurement**, do not claim a win unmeasured |
| `review` | Requires human judgment (security, caching policy) | **Flag only**, suggest fix, never silently apply |

**Security rules are never auto-applied silently** even when `static` — surface them.

---

## Output Contract (review mode)

For every violation, output exactly:

- **Rule ID**: e.g. `media-lcp-image`
- **Tier**: `static` | `compiler` | `runtime` | `review`
- **Impact**: `Critical` | `High` | `Medium` | `Low` — and the metric (LCP / CLS / INP / TBT / TTFB / a11y / security / correctness / bundle)
- **Location**: `path:line`
- **Issue**: one sentence — what is wrong
- **Fix**: the refactored snippet (the rule's Good example, adapted to context)
- **Verify**: how to confirm the fix (compiler clean / Lighthouse delta / grep returns nothing)

Group findings by Impact (Critical first). If a rule is `review` tier, say
**"flag for human"** instead of applying it.

---

## Rule Index

Rules live in `rules/` grouped by code surface, so only the relevant file need be
loaded. Detection patterns (grep/AST) for every `static` rule are in
`detection-cheatsheet.md`.

| Prefix | Category | Priority | File |
|---|---|---|---|
| `media-` | Media & LCP | Critical | [rules/media-fonts.md](rules/media-fonts.md) |
| `font-` | Fonts & Critical CSS | High | [rules/media-fonts.md](rules/media-fonts.md) |
| `hydra-` | Hydration Correctness | Critical | [rules/hydration-state.md](rules/hydration-state.md) |
| `state-` | SSR-safe State (Pinia / useState) | High | [rules/hydration-state.md](rules/hydration-state.md) |
| `bundle-` | Bundle & Code-Splitting | Critical | [rules/bundle-build-thirdparty.md](rules/bundle-build-thirdparty.md) |
| `build-` | Build / Vite / Nitro | Low | [rules/bundle-build-thirdparty.md](rules/bundle-build-thirdparty.md) |
| `tp-` | Third-Party Scripts | Medium | [rules/bundle-build-thirdparty.md](rules/bundle-build-thirdparty.md) |
| `data-` | Data Fetching | High | [rules/data-routing.md](rules/data-routing.md) |
| `route-` | Rendering Strategy (routeRules) | High | [rules/data-routing.md](rules/data-routing.md) |
| `reactive-` | Reactivity | High | [rules/reactivity-rendering.md](rules/reactivity-rendering.md) |
| `render-` | Rendering Perf | High | [rules/reactivity-rendering.md](rules/reactivity-rendering.md) |
| `a11y-` | Accessibility | High | [rules/quality-a11y-security.md](rules/quality-a11y-security.md) |
| `sec-` | Security / Client Trust Boundary | Critical | [rules/quality-a11y-security.md](rules/quality-a11y-security.md) |
| `leak-` | Memory & Lifecycle | Medium | [rules/quality-a11y-security.md](rules/quality-a11y-security.md) |
| `ts-` | TypeScript Contracts | Medium | [rules/quality-a11y-security.md](rules/quality-a11y-security.md) |
| `seo-` | SEO Meta (indexability) | Low | [rules/seo-budgets.md](rules/seo-budgets.md) |
| `budget-` | Perf Budgets / Observability | Low | [rules/seo-budgets.md](rules/seo-budgets.md) |

---

## Review Procedure

1. Identify the **code surface(s)** in scope (a `.vue` page, a component, a
   composable, `nuxt.config.ts`, a PR diff).
2. Load only the matching `rules/*.md` file(s) from the index.
3. For each `static`/`compiler` rule, run its detection pattern
   (`detection-cheatsheet.md`).
4. Emit findings via the Output Contract, Critical → Low.
5. For `runtime` rules, propose and then **measure** (`nuxi analyze`, Lighthouse).
   Never report an unmeasured runtime win as confirmed.
6. House-style alignment: this repo's `CLAUDE.md` already mandates hero `preload`
   prop (not manual `useHead`), `Lazy* hydrate-on-visible` for below-fold, and no
   feature-barrel self-import. Those are encoded as rules (`media-no-manual-preload`,
   `bundle-lazy-hydrate`, `bundle-no-barrel-cycle`) — enforce them.
7. Repo-specific facts that change detection/fixes (details in
   `detection-cheatsheet.md` → *Notes for the agent*):
   - **Images are `<nuxt-img>` (kebab-case)**, not `<NuxtImg>`. Detection patterns
     match both; emit fixes as `<nuxt-img>`.
   - **Fonts are manually self-hosted "Somar"** via `@font-face` in
     `app/assets/scss/_fonts.scss` (currently `.otf`, size-adjusted to Cairo).
     `font-woff2` is the real win; apply `font-` fixes as raw CSS and keep
     `size-adjust` — do **not** migrate Somar into `@nuxt/fonts`.
