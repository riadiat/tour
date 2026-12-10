<template>
  <CityGuideView v-if="guide" :guide="guide" />
</template>

<script setup lang="ts">
// City-guide sales page (/cities/[id]/guide). Live data from
// GET tours/regions/{id} + /city-guide (see useCityGuide). An unknown city, or
// a city without a guide, is a 404; any other failure shows the error page.
const route = useRoute();
const { t, locale } = useI18n();

const id = computed(() => String(route.params.id));
const { data: guide, error } = await useCityGuide(id);

if (error.value) {
  throw createError({ statusCode: 500, statusMessage: "City guide unavailable", fatal: true });
}
if (!guide.value) {
  throw createError({ statusCode: 404, statusMessage: "City not found", fatal: true });
}

const abs = useAbsoluteUrl();
const description = computed(() => {
  const g = guide.value;
  if (!g) return "";
  const topics = g.contents.map((c) => c.title).filter(Boolean).slice(0, 6).join(locale.value === "ar" ? "، " : ", ");
  return t("cities.guide.seo_description", { city: g.name, topics: topics || t("cities.guide.subtitle") });
});

usePageSeo({
  title: () => (guide.value ? t("cities.guide.seo_title", { city: guide.value.name }) : ""),
  description,
  image: () => guide.value?.preview_images[0],
  imageAlt: () => guide.value?.title,
  contentText: () => guide.value?.name,
  // Mirrors <CityGuideView>'s trail: Home → city → guide.
  breadcrumbs: () =>
    guide.value
      ? [
          { name: guide.value.name, path: `/cities/${guide.value.regionId}` },
          { name: t("cities.guide.breadcrumb") },
        ]
      : null,
  // The guide is sold on this page (digital product with a listed price).
  jsonLd: () => {
    const g = guide.value;
    if (!g) return null;
    return compactJsonLd({
      "@type": "Product",
      name: g.title,
      description: description.value,
      image: g.preview_images.slice(0, 5).map((src) => abs(src)),
      url: abs(route.path),
      offers:
        g.price != null && g.price > 0
          ? {
              "@type": "Offer",
              price: g.price,
              priceCurrency: g.currency || "SAR",
              availability: "https://schema.org/InStock",
              url: abs(route.path),
            }
          : undefined,
    });
  },
});
</script>
