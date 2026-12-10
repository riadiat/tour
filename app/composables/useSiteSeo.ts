/**
 * Site-wide head tags, called once from app.vue (and error.vue):
 *
 * - title template "Page | Brand" (kept as-is when the title already carries
 *   the brand as one of its " | " segments);
 * - default description, Open Graph and social image for pages that set none;
 * - canonical URL (production origin, current locale, no tracking/filter
 *   query — only `?page=N` survives, so paginated listings stay distinct);
 * - hreflang alternates ar / en / x-default (x-default → Arabic, the
 *   unprefixed default), og:url, og:locale + og:locale:alternate.
 *
 * Private sections (see shared/utils/seo.ts) get no canonical/hreflang: they're
 * noindex and must not advertise alternates.
 */

const OG_LOCALES: Record<string, string> = { ar: "ar_SA", en: "en_US" };
const DEFAULT_OG_IMAGE = "/og-default.jpg";

export function useSiteSeo() {
  const { t, locale, locales } = useI18n();
  const route = useRoute();
  const switchLocalePath = useSwitchLocalePath();
  const abs = useAbsoluteUrl();

  const brand = computed(() => t("brand"));

  /** `?page=N` for paginated listings (N > 1), else "". */
  const pageQuery = computed(() => {
    const page = Number(route.query.page);
    return Number.isInteger(page) && page > 1 ? `?page=${page}` : "";
  });

  /** "/tours/" → "/tours"; query reduced to a meaningful `page`. */
  const canonicalPath = computed(() => {
    const path = route.path.length > 1 ? route.path.replace(/\/+$/, "") : route.path;
    return `${path}${pageQuery.value}`;
  });

  const indexable = computed(() => !isPrivatePath(route.path));

  // A page whose backend content exists only in Arabic (see usePageSeo →
  // contentText) points its canonical at the Arabic URL and drops hreflang.
  const override = useCanonicalLocaleOverride();
  const canonicalLocale = computed(() =>
    override.value?.path === route.path ? override.value.locale : null
  );
  const canonicalHref = computed(() => {
    if (!canonicalLocale.value) return abs(canonicalPath.value);
    const path = switchLocalePath(canonicalLocale.value as never)?.split(/[?#]/)[0] || "/";
    return abs(path.length > 1 ? path.replace(/\/+$/, "") : path);
  });

  const alternates = computed(() => {
    if (!indexable.value || canonicalLocale.value) return [];
    // hreflang uses the locale's language tag (ar-SA / en-US), the same values
    // the sitemap's xhtml:link alternates carry, so the two never disagree.
    const list = locales.value as { code: string; language?: string }[];
    const links = list
      .map(({ code, language }) => {
        const path = switchLocalePath(code as never)?.split(/[?#]/)[0];
        return path
          ? {
              rel: "alternate" as const,
              hreflang: language || code,
              // Same page of a paginated listing in the other language.
              href: abs(`${path.length > 1 ? path.replace(/\/+$/, "") : path}${pageQuery.value}`),
            }
          : null;
      })
      .filter((l): l is { rel: "alternate"; hreflang: string; href: string } => !!l?.href);
    const defaultTag = list.find((l) => l.code === "ar")?.language || "ar";
    const fallback = links.find((l) => l.hreflang === defaultTag);
    if (fallback) links.push({ ...fallback, hreflang: "x-default" });
    return links;
  });

  useHead({
    titleTemplate: (title?: string) => {
      if (!title) return `${t("seo.title")} | ${brand.value}`;
      return title.split(" | ").includes(brand.value) ? title : `${title} | ${brand.value}`;
    },
    link: () => [
      ...(indexable.value && canonicalHref.value
        ? [{ key: "canonical", rel: "canonical" as const, href: canonicalHref.value }]
        : []),
      ...alternates.value.map((l) => ({ key: `alt-${l.hreflang}`, ...l })),
    ],
  });

  useSeoMeta({
    description: () => t("seo.description"),
    ogTitle: () => t("seo.title"),
    ogDescription: () => t("seo.description"),
    ogSiteName: brand,
    ogType: "website",
    ogUrl: () => canonicalHref.value,
    ogLocale: () => OG_LOCALES[locale.value] ?? locale.value,
    ogLocaleAlternate: () =>
      (locales.value as { code: string }[])
        .map((l) => l.code)
        .filter((c) => c !== locale.value)
        .map((c) => OG_LOCALES[c] ?? c),
    ogImage: () => abs(DEFAULT_OG_IMAGE),
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: () => t("seo.title"),
    twitterCard: "summary_large_image",
  });
}

/**
 * Organization + WebSite structured data for the home page. Only facts the
 * site itself shows: brand name, logo, official social accounts (footer) and
 * the parent company Riadiat (footer + About page).
 */
export function useOrganizationJsonLd() {
  const { t, locale } = useI18n();
  const abs = useAbsoluteUrl();
  const localePath = useLocalePath();

  useJsonLd("site", () => {
    const home = abs(localePath("/"));
    const orgId = `${abs("/")}#organization`;
    return [
      {
        "@type": "Organization",
        "@id": orgId,
        name: t("brand"),
        url: abs("/"),
        logo: abs("/brand/logo.svg"),
        sameAs: Object.values(OFFICIAL_SOCIAL_LINKS),
        parentOrganization: { "@type": "Organization", name: t("seo.parent_org"), url: "https://riadiat.sa" },
      },
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        name: t("brand"),
        url: home,
        inLanguage: locale.value,
        publisher: { "@id": orgId },
      },
    ];
  });
}
