<template>
  <div class="bg-bg">
    <CityHero :hero="city.hero" :name="city.name" @buy-guide="onBuyGuide" />

    <LazyCityAbout hydrate-on-visible :about="city.about" :name="city.name" />
    <LazyCityLandmarks hydrate-on-visible :landmarks="city.landmarks" :name="city.name" />
    <LazyCityMap hydrate-on-visible :map="city.map" />
    <LazyCityFigures hydrate-on-visible :figures="city.figures" :name="city.name" />
    <LazyCityExperiences hydrate-on-visible :experiences="city.experiences" :name="city.name" />
    <LazyCityTours hydrate-on-visible :tours="city.tours" :name="city.name" />
    <LazyCityGuides hydrate-on-visible :guides="city.guides" />
    <LazyCityGuideCta
      hydrate-on-visible
      :benefits="city.guideBenefits"
      :price="city.hero.guidePrice"
      :name="city.name"
      @buy="onBuyGuide"
    />
  </div>
</template>

<script setup lang="ts">
import type { CityDetail } from "~/composables/useCityDetail";

const props = defineProps<{ city: CityDetail }>();
const localePath = useLocalePath();

// The hero and CTA buttons share one handler: open the city's guide sales page.
function onBuyGuide() {
  navigateTo(localePath(`/cities/${props.city.id}/guide`));
}
</script>
