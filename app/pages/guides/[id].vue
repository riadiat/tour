<template>
  <GuideProfileView v-if="guide" :guide="guide" :reviews="reviews" />
</template>

<script setup lang="ts">
// Tour-guide profile page (/guides/[id]). Live data from GET tours/guides/{id}
// (+ /reviews). An unknown or unpublished guide is a real 404 (the API answers
// 404 for both); any other failure surfaces the branded error page.
const route = useRoute();
const { t } = useI18n();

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

useSeoMeta({
  title: () => t("guides.detail.seo_title", { name: guide.value?.name ?? "" }),
  description: () => guide.value?.about || guide.value?.headline || "",
  ogTitle: () => guide.value?.name ?? "",
  ogDescription: () => guide.value?.headline || "",
  ogImage: () => guide.value?.photo || undefined,
});
</script>
