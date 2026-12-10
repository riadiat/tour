import type { MaybeRefOrGetter } from "vue";

/**
 * SEO for one page: title, description, Open Graph/Twitter, robots and JSON-LD,
 * from a single call. Canonical, hreflang and og:url/og:locale are added for
 * every page by `useSiteSeo()` in app.vue, so pages don't repeat them.
 *
 *   usePageSeo({
 *     title: () => tour.value?.title,
 *     description: () => tour.value?.about,          // backend content first…
 *     fallbackDescription: () => t("tours.detail.seo_description", { … }), // …localized fallback
 *     image: () => tour.value?.gallery[0],
 *     breadcrumbs: () => [{ name: t("tours.title"), path: "/tours" }, { name: tour.value!.title }],
 *     jsonLd: () => ({ "@type": "TouristTrip", … }),
 *   });
 *
 * - `title` is the bare page title; the title template in app.vue appends the brand.
 * - `description` candidates are HTML-stripped, trimmed to 160 chars and dropped
 *   when they aren't in the page's language (the API falls back to Arabic for
 *   untranslated fields), so an English page never gets an Arabic snippet.
 * - `breadcrumbs` paths are locale-neutral ("/tours"); they're localized and made
 *   absolute here. Pass the same trail the page shows (Home is prepended).
 */

export type JsonLdNode = Record<string, unknown>;

export interface SeoCrumb {
  name: string;
  /** Locale-neutral path; omit for the current page (last crumb). */
  path?: string;
}

export interface PageSeoOptions {
  title: MaybeRefOrGetter<string | null | undefined>;
  /** Backend text, or several candidates in order of preference. */
  description?: MaybeRefOrGetter<string | null | undefined | (string | null | undefined)[]>;
  fallbackDescription?: MaybeRefOrGetter<string | null | undefined>;
  image?: MaybeRefOrGetter<string | null | undefined>;
  imageAlt?: MaybeRefOrGetter<string | null | undefined>;
  type?: "website" | "article" | "profile";
  /** Keep the page out of search results (thank-you pages, personal pages). */
  noindex?: boolean;
  breadcrumbs?: MaybeRefOrGetter<SeoCrumb[] | null | undefined>;
  /** One or more schema.org nodes (without @context). */
  jsonLd?: MaybeRefOrGetter<JsonLdNode | JsonLdNode[] | null | undefined>;
  /**
   * Backend text the page is built from (usually its title). The API serves the
   * Arabic copy when an item has no English translation; when this text is not
   * in the page's language, the page is a duplicate of the Arabic one, so it
   * canonicalizes to Arabic and advertises no hreflang alternates.
   */
  contentText?: MaybeRefOrGetter<string | null | undefined>;
}

/**
 * Per-route override read by useSiteSeo(): the locale whose URL is canonical
 * for the current page (set when the content isn't translated). Keyed by path
 * so a stale value never leaks into the next page after client navigation.
 */
export function useCanonicalLocaleOverride() {
  return useState<{ path: string; locale: string } | null>("seo:canonical-locale", () => null);
}

/** Absolute URL on the site origin for a path or an already-absolute URL. */
export function useAbsoluteUrl() {
  const site = useSiteConfig();
  const origin = computed(() => String(site.url || SITE_URL_DEFAULT).replace(/\/+$/, ""));
  return (value: string | null | undefined): string | undefined => {
    if (!value) return undefined;
    if (/^https?:\/\//i.test(value)) return value;
    if (value.startsWith("//")) return `https:${value}`;
    return `${origin.value}${value.startsWith("/") ? "" : "/"}${value}`;
  };
}

/** Emit schema.org JSON-LD. `key` dedupes the script across components. */
export function useJsonLd(key: string, data: MaybeRefOrGetter<JsonLdNode | JsonLdNode[] | null | undefined>) {
  useHead(() => {
    const value = toValue(data);
    const nodes = (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean);
    if (!nodes.length) return {};
    const payload =
      nodes.length === 1
        ? { "@context": "https://schema.org", ...nodes[0] }
        : { "@context": "https://schema.org", "@graph": nodes };
    return {
      script: [{ key: `ld-${key}`, type: "application/ld+json", innerHTML: serializeJsonLd(payload) }],
    };
  });
}

/** BreadcrumbList JSON-LD from locale-neutral crumbs (Home is prepended). */
export function useBreadcrumbJsonLd(crumbs: MaybeRefOrGetter<SeoCrumb[] | null | undefined>) {
  const { t } = useI18n();
  const localePath = useLocalePath();
  const route = useRoute();
  const abs = useAbsoluteUrl();

  useJsonLd("breadcrumbs", () => {
    const list = toValue(crumbs)?.filter((c) => c.name?.trim());
    if (!list?.length) return null;
    const withHome = list[0]?.path === "/" ? list : [{ name: t("nav.home"), path: "/" }, ...list];
    return {
      "@type": "BreadcrumbList",
      itemListElement: withHome.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: plainText(c.name),
        item: abs(c.path != null ? localePath(c.path) : route.path),
      })),
    };
  });
}

export function usePageSeo(options: PageSeoOptions) {
  const { t, locale } = useI18n();
  const abs = useAbsoluteUrl();

  const title = computed(() => plainText(toValue(options.title)) || t("seo.title"));
  const description = computed(
    () =>
      pickDescription([toValue(options.description), toValue(options.fallbackDescription)].flat(), locale.value) ||
      t("seo.description")
  );
  const image = computed(() => abs(toValue(options.image)));

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: options.type ?? "website",
    // Undefined keeps the site-wide default image set in app.vue.
    ogImage: () => image.value,
    ogImageAlt: () => (image.value ? plainText(toValue(options.imageAlt)) || title.value : undefined),
    twitterImage: () => image.value,
  });

  if (options.contentText !== undefined) {
    const route = useRoute();
    const override = useCanonicalLocaleOverride();
    watchEffect(() => {
      const text = plainText(toValue(options.contentText));
      const untranslated = locale.value !== "ar" && !!text && !isInLocale(text, locale.value);
      if (untranslated) override.value = { path: route.path, locale: "ar" };
      else if (override.value?.path === route.path) override.value = null;
    });
  }

  if (options.noindex) useRobotsRule(false);
  if (options.breadcrumbs) useBreadcrumbJsonLd(options.breadcrumbs);
  if (options.jsonLd) useJsonLd("page", options.jsonLd);

  return { title, description };
}
