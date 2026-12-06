<template>
  <CityGuidePurchased :guide="guide" />
</template>

<script setup lang="ts">
// Post-purchase city-guide page (/cities/[id]/guide/success). Reached after the
// guide is bought; a thin composition point over <CityGuidePurchased>. Shares
// the same useCityGuide() data as the sales page, so order/discount details
// stay in sync.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { guide } = useCityGuide(id.value);

useSeoMeta({
  title: () => t("cities.guide.success.seo_title", { city: guide.value.name }),
  description: () => t("cities.guide.success.subtitle"),
});
</script>
