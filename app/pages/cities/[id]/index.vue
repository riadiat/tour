<template>
  <CityDetailView v-if="found" :city="city" />
</template>

<script setup lang="ts">
// City details page (/cities/[id]). A thin composition point — all layout and
// sections live in <CityDetailView>, mirroring app/pages/tours/[id].vue. The id
// is a region id from GET tours/home; see useCityDetail() for what is live.
const route = useRoute();
const { t, locale } = useI18n();

const id = computed(() => String(route.params.id));
const { city, ready, found } = useCityDetail(id.value);
await ready;

// The id must be one of the API's regions (GET tours/home → city_highlights).
if (!found.value) {
  throw createError({ statusCode: 404, statusMessage: "City not found", fatal: true });
}

const abs = useAbsoluteUrl();

usePageSeo({
  title: () => t("cities.seo_title", { city: city.value.name }),
  description: () => [city.value.about.paragraphs.join(" "), city.value.hero.subtitle],
  fallbackDescription: () => t("cities.seo_description", { city: city.value.name }),
  image: () => city.value.hero.image,
  imageAlt: () => city.value.name,
  contentText: () => city.value.name,
  // <CityHero>'s trail is Home → Cities → city; "Cities" links back home, so
  // the structured trail is Home → city.
  breadcrumbs: () => [{ name: city.value.name }],
  jsonLd: () =>
    compactJsonLd({
      "@type": "TouristDestination",
      name: city.value.name,
      description:
        pickDescription([city.value.about.paragraphs.join(" "), city.value.hero.subtitle], locale.value, 500) ||
        undefined,
      image: abs(city.value.hero.image),
      url: abs(route.path),
      containedInPlace: city.value.region ? { "@type": "AdministrativeArea", name: city.value.region } : undefined,
      // The landmarks the page lists.
      includesAttraction: city.value.landmarks.items.slice(0, 20).map((l) =>
        compactJsonLd({ "@type": "TouristAttraction", name: l.title, image: abs(l.image) })
      ),
    }),
});
</script>
