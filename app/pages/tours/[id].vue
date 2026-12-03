<template>
  <TourDetailView :tour="tour" />
</template>

<script setup lang="ts">
// Tour details page (/tours/[id]). A thin composition point — all layout and
// sections live in <TourDetailView>, mirroring app/pages/tours/index.vue. The
// id drives the (currently sample) data from useTourDetail(); swapping in a
// live fetch later is a drop-in change.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { tour } = useTourDetail(id.value);

useSeoMeta({
  title: () => t("tours.detail.seo_title", { title: tour.value.title }),
  description: () => tour.value.about,
  ogTitle: () => tour.value.title,
  ogDescription: () => tour.value.subtitle,
});
</script>
