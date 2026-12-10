<template>
  <HomeToursCarousel
    title-id="home-world-tours-title"
    :title="t('home.world_tours.title')"
    :tours="home?.international_tours ?? []"
    :cta-label="t('home.world_tours.cta')"
    :cta-to="localePath('/tours')"
    :empty-text="t('home.world_tours.empty')"
  />
</template>

<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();

// "Tours around the world" from GET /api/v1/tours/home (`international_tours`,
// requested in BACKEND_REQUESTS.md #25); shows an empty state until they arrive.
const { data: home } = useToursHome();
</script>
