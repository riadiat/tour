<template>
  <GuideDashboard />
</template>

<script setup lang="ts">
// Thin page: the guide dashboard chrome lives in the `guide` layout and the
// content is composed in GuideDashboard.
definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();

useSeoMeta({
  title: () => t("guide.seo_title"),
});
</script>
