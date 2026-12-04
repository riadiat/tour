<template>
  <GuideProfileView :guide="guide" />
</template>

<script setup lang="ts">
// Tour-guide profile page (/guides/[id]). A thin composition point — all layout
// and sections live in <GuideProfileView>, mirroring app/pages/tours/[id].vue.
// The id drives the (currently sample) data from useGuideProfile(); swapping in
// a live fetch later is a drop-in change.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { guide } = useGuideProfile(id.value);

useSeoMeta({
  title: () => t("guides.detail.seo_title", { name: guide.value.name }),
  description: () => guide.value.about,
  ogTitle: () => guide.value.name,
  ogDescription: () => guide.value.headline,
});
</script>
