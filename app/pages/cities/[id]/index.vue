<template>
  <CityDetailView :city="city" />
</template>

<script setup lang="ts">
// City details page (/cities/[id]). A thin composition point — all layout and
// sections live in <CityDetailView>, mirroring app/pages/tours/[id].vue. The id
// drives the (currently sample) data from useCityDetail(); swapping in a live
// fetch later is a drop-in change.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { city } = useCityDetail(id.value);

useSeoMeta({
  title: () => t("cities.seo_title", { city: city.value.name }),
  description: () => city.value.hero.subtitle,
  ogTitle: () => city.value.name,
  ogDescription: () => city.value.hero.subtitle,
});
</script>
