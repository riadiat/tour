<template>
  <HomeToursCarousel
    title-id="home-tours-title"
    :title="t('home.tours.title')"
    :tours="home?.featured_tours ?? []"
    :cta-label="t('home.tours.cta')"
    :cta-to="localePath('/tours')"
  />
</template>

<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();

// Live "featured tours" from GET /api/v1/tours/home (`featured_tours`); the
// section hides when there are none.
const { data: home } = useToursHome();
</script>
