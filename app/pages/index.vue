<template>
  <div>
    <!-- Hero -->
    <HomeHero />


    <!-- Browse tours by category/type -->
    <LazyHomeCategories hydrate-on-visible />

    <!-- Explore cities: landmarks & notable figures -->
    <LazyHomeLandmarks hydrate-on-visible />

    <!-- Selected tours carousel -->
    <LazyHomeTours hydrate-on-visible />

    <!-- Tours around the world (international tours) -->
    <LazyHomeWorldTours hydrate-on-visible />

    <!-- How booking works: 3 steps + CTAs -->
    <LazyHomeHowItWorks hydrate-on-visible />

    <!-- Top tour guides -->
    <LazyHomeGuides hydrate-on-visible />

    <!-- Top exhibitions -->
    <!-- <HomeExhibitions /> -->

    <!-- Hosting & accommodation places -->
    <!-- <HomePlaces /> -->

    <!-- Experiences around the world -->
    <!-- <HomeExperiences /> -->

    <!-- Join us / register CTAs -->
    <LazyHomeJoin hydrate-on-visible />

    <!-- Download the app -->
    <!-- <HomeDownloadBanner /> -->

    <!-- Testimonials carousel -->
    <LazyHomeTestimonials hydrate-on-visible />

    <!-- Frequently asked questions -->
    <LazyHomeFaq hydrate-on-visible />

    <!-- Partners: sector filter, logo wall + "become a partner" CTA -->
    <LazyHomePartners hydrate-on-visible />
  </div>
</template>

<script setup lang="ts">
// The home page is a pure composition of section components; each owns its own
// data and i18n. It carries the site-level title/description and the
// Organization + WebSite structured data.
const { t } = useI18n();

usePageSeo({
  title: () => t("seo.title"),
  description: () => t("seo.description"),
});
useOrganizationJsonLd();
</script>
