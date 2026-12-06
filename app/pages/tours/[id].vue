<template>
  <TourDetailView v-if="tour" :tour="tour" />
</template>

<script setup lang="ts">
// Tour details page (/tours/[id]). A thin composition point — all layout and
// sections live in <TourDetailView>. Data comes from GET tours/{id}; a tour
// that can't be loaded becomes a 404.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { tour, ready } = useTourDetail(id.value);
await ready;

if (!tour.value) {
  throw createError({ statusCode: 404, statusMessage: "Tour not found", fatal: true });
}

useSeoMeta({
  title: () => t("tours.detail.seo_title", { title: tour.value?.title ?? "" }),
  description: () => tour.value?.about ?? "",
  ogTitle: () => tour.value?.title ?? "",
  ogDescription: () => tour.value?.subtitle ?? "",
});
</script>
