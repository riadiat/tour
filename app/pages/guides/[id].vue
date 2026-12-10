<template>
  <GuideProfileView v-if="guide" :guide="guide" :reviews="reviews" />
</template>

<script setup lang="ts">
// Tour-guide profile page (/guides/[id]). Live data from GET tours/guides/{id}
// (+ /reviews). An unknown or unpublished guide is a real 404 (the API answers
// 404 for both); any other failure surfaces the branded error page.
const route = useRoute();
const { t, locale } = useI18n();

const id = computed(() => String(route.params.id));
const { profile, reviews: reviewsReq } = useGuideProfile(id);

const { data: guide, error } = await profile;
const { data: reviews } = await reviewsReq;

if (error.value) {
  throw createError({ statusCode: 500, statusMessage: "Guide unavailable", fatal: true });
}
if (!guide.value) {
  throw createError({ statusCode: 404, statusMessage: "Guide not found", fatal: true });
}

const abs = useAbsoluteUrl();

usePageSeo({
  title: () => (guide.value ? t("guides.detail.seo_title", { name: guide.value.name }) : ""),
  description: () => [guide.value?.about, guide.value?.headline],
  fallbackDescription: () => (guide.value ? t("guides.detail.seo_description", { name: guide.value.name }) : ""),
  image: () => guide.value?.photo,
  imageAlt: () => guide.value?.name,
  type: "profile",
  contentText: () => guide.value?.headline || guide.value?.about,
  // Mirrors the visible trail in <GuideProfileView>: Guides → this guide.
  breadcrumbs: () =>
    guide.value ? [{ name: t("guides.detail.breadcrumb"), path: "/guides" }, { name: guide.value.name }] : null,
  // Public profile only: name, photo, headline, languages and cities the page
  // itself shows. No contact details, license numbers or other private data.
  jsonLd: () => {
    const g = guide.value;
    if (!g) return null;
    return {
      "@type": "ProfilePage",
      url: abs(route.path),
      mainEntity: compactJsonLd({
        "@type": "Person",
        name: g.name,
        image: abs(g.photo),
        description: pickDescription([g.headline, g.about], locale.value, 300) || undefined,
        jobTitle: t("guides.detail.job_title"),
        knowsLanguage: g.languages,
        areaServed: g.coverage_cities.map((name) => ({ "@type": "City", name })),
      }),
    };
  },
});
</script>
