<template>
  <CityGuideView v-if="guide" :guide="guide" />
</template>

<script setup lang="ts">
// City-guide sales page (/cities/[id]/guide). Live data from
// GET tours/regions/{id} + /city-guide (see useCityGuide). An unknown city, or
// a city without a guide, is a 404; any other failure shows the error page.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { data: guide, error } = await useCityGuide(id);

if (error.value) {
  throw createError({ statusCode: 500, statusMessage: "City guide unavailable", fatal: true });
}
if (!guide.value) {
  throw createError({ statusCode: 404, statusMessage: "City not found", fatal: true });
}

useSeoMeta({
  title: () => t("cities.guide.seo_title", { city: guide.value?.name ?? "" }),
  description: () => t("cities.guide.subtitle"),
  ogTitle: () => guide.value?.title ?? "",
  ogDescription: () => t("cities.guide.subtitle"),
  ogImage: () => guide.value?.preview_images[0] || undefined,
});
</script>
