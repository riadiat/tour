<template>
  <div>
    <AboutHero @learn-more="scrollToJourney" />
    <LazyAboutPlatform hydrate-on-visible />
    <LazyAboutWhy hydrate-on-visible />
    <LazyAboutStats hydrate-on-visible />
    <LazyAboutServices hydrate-on-visible />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();

useSeoMeta({
  title: () => t("about.seo_title"),
  description: () => t("about.seo_description"),
});

function scrollToJourney() {
  if (import.meta.client) {
    document.getElementById("journey")?.scrollIntoView({ behavior: "smooth" });
  }
}
</script>
