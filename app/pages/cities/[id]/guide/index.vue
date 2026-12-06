<template>
  <CityGuideView :guide="guide" />
</template>

<script setup lang="ts">
// City-guide sales page (/cities/[id]/guide). A thin composition point — all
// layout lives in <CityGuideView>, mirroring app/pages/cities/[id]/index.vue.
// The id drives the (currently sample) data from useCityGuide(); swapping in a
// live fetch later is a drop-in change.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { guide } = useCityGuide(id.value);

useSeoMeta({
  title: () => t("cities.guide.seo_title", { city: guide.value.name }),
  description: () => t("cities.guide.subtitle"),
  ogTitle: () => t("cities.guide.title", { city: guide.value.name }),
  ogDescription: () => t("cities.guide.subtitle"),
});
</script>
