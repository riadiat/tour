<template>
  <ToursListing />
</template>

<script setup lang="ts">
// The tours schedule page (مواعيد الجولات) is a thin wrapper: all listing
// state, filtering and layout live in <ToursListing>, keeping this page a
// pure composition point (mirrors app/pages/index.vue).
const { t } = useI18n();

usePageSeo({
  title: () => t("tours.seo_title"),
  description: () => t("tours.seo_description"),
  // Mirrors the visible trail in <ToursListing>: Home → Tours.
  breadcrumbs: () => [{ name: t("tours.title") }],
});
</script>
