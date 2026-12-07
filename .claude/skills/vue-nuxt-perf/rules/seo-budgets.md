# SEO Meta (`seo-`) · Perf Budgets / Observability (`budget-`)

> SEO meta rules are about **indexability**, not CWV — kept separate from `media-`/`font-`
> CWV rules on purpose. Budgets are how you keep wins from regressing.

---

## seo- — SEO Meta (Low)

### seo-meta
- **Priority** Medium · **Impact** indexability/social · **Tier** static
- **Detect** A routable page with no `useSeoMeta`/`useHead` title + description, or meta set imperatively client-side only.
- **Why** Server-rendered title/description/OG drive search snippets and social cards; client-only meta is missed by many crawlers.
- **Bad** No meta, or `onMounted(() => document.title = '…')`.
- **Good**
  ```ts
  useSeoMeta({
    title: 'عنوان الصفحة | رياديات',
    description: '…',
    ogTitle: '…', ogImage: '/images/og.webp', twitterCard: 'summary_large_image',
  })
  ```
- **Auto-fix** Add `useSeoMeta` with title/description/OG. **Related** `seo-canonical`, `a11y-lang-dir`.

### seo-canonical
- **Priority** Low · **Impact** indexability · **Tier** static
- **Detect** Pages reachable by multiple URLs (query params, trailing slash, pagination) with no canonical link.
- **Why** Canonicals prevent duplicate-content dilution.
- **Good** `useHead({ link: [{ rel: 'canonical', href: `https://riadiat.sa${route.path}` }] })`.
- **Auto-fix** Add a canonical link for the clean URL. **Related** `seo-meta`.

### seo-structured-data
- **Priority** Low · **Impact** rich results · **Tier** review
- **Detect** Entity pages (course, article, organization, breadcrumb) without JSON-LD structured data.
- **Why** Schema.org markup enables rich snippets.
- **Good** `useSchemaOrg([...])` (nuxt-schema-org) or a JSON-LD `<script type="application/ld+json">` via `useHead`.
- **Action** Add the relevant schema type. **Tier review** (correct type/fields need judgment). **Related** `seo-meta`.

### seo-og-tags
- **Priority** Low · **Impact** social · **Tier** static
- **Detect** Missing/!1200×630 OG image, or OG image referencing a non-existent/raw path.
- **Why** Social cards need a valid, correctly-sized `og:image`.
- **Good** Provide a `1200×630` `ogImage` (a local webp/png) via `useSeoMeta`. **Auto-fix** Add/repair `ogImage`. **Related** `seo-meta`.

---

## budget- — Perf Budgets / Observability (Low)

### budget-analyze-ci
- **Priority** Low · **Impact** bundle regression · **Tier** runtime
- **Detect** No bundle-size check in CI; chunk sizes drift unnoticed across PRs.
- **Why** Without a budget, bundles only grow.
- **Fix** Gate CI on `nuxi analyze` output / a size-limit config with per-chunk thresholds; fail PRs that exceed budget. **Verify** CI fails on regression. **Related** `bundle-analyze`.

### budget-lighthouse-ci
- **Priority** Low · **Impact** CWV regression · **Tier** runtime
- **Detect** No Lighthouse CI / CWV assertion on key routes.
- **Why** CWV silently regresses without an automated gate.
- **Fix** Add Lighthouse CI (`@lhci/cli`) with assertions (LCP < 2.5s, CLS < 0.1, TBT budget) on home + top routes. **Verify** CI report. **Related** `budget-rum-vitals`.

### budget-rum-vitals
- **Priority** Low · **Impact** field CWV · **Tier** runtime
- **Detect** No real-user Web Vitals collection (lab-only).
- **Why** Lab scores ≠ field scores (Google ranks on field/CrUX). RUM surfaces what users actually experience.
- **Fix** Collect `web-vitals` (LCP/CLS/INP/FCP/TTFB) via `useScript`/a plugin, send to an analytics endpoint. **Verify** dashboard receives metrics. **Related** `tp-use-script`, `budget-lighthouse-ci`.
