<template>
  <PlanView />
</template>

<script setup lang="ts">
// "Plan your trip" page (/plan — خطط رحلتك). A thin composition point mirroring
// app/pages/tours/index.vue: all layout and state live in <PlanView> and
// usePlanner(). The Arabic (default, unprefixed) locale serves it at /plan and
// English at /en/plan.
const { t } = useI18n();

useSeoMeta({
  title: () => t("plan.seo_title"),
  description: () => t("plan.seo_description"),
});
</script>
