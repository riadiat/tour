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
// data and i18n, so this page needs no script state of its own.
</script>
