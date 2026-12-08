<template>
  <GuideAssignmentsView />
</template>

<script setup lang="ts">
// Thin page: the guide chrome comes from the `guide` layout, the content from
// GuideAssignmentsView (data: useGuideAssignments).
definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();

useSeoMeta({
  title: () => t("guide.assignments.seo_title"),
});
</script>
