<template>
  <CityDetailView v-if="found" :city="city" />
</template>

<script setup lang="ts">
// City details page (/cities/[id]). A thin composition point — all layout and
// sections live in <CityDetailView>, mirroring app/pages/tours/[id].vue. The id
// is a region id from GET tours/home; see useCityDetail() for what is live.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { city, ready, found } = useCityDetail(id.value);
await ready;

// The id must be one of the API's regions (GET tours/home → city_highlights).
if (!found.value) {
  throw createError({ statusCode: 404, statusMessage: "City not found", fatal: true });
}

useSeoMeta({
  title: () => t("cities.seo_title", { city: city.value.name }),
  description: () => city.value.hero.subtitle,
  ogTitle: () => city.value.name,
  ogDescription: () => city.value.hero.subtitle,
});
</script>
