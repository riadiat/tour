<template>
  <RequestView />
</template>

<script setup lang="ts">
// "Request your trip" page (/request — اطلب رحلتك). A thin composition point
// mirroring app/pages/plan.vue: all layout and state live in <RequestView> and
// useTripRequest(). The Arabic (default, unprefixed) locale serves it at
// /request and English at /en/request.
const { t } = useI18n();

usePageSeo({
  title: () => t("request.seo_title"),
  description: () => t("request.seo_description"),
  breadcrumbs: () => [{ name: t("request.breadcrumb") }],
});
</script>
