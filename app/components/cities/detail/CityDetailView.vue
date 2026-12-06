<template>
  <div class="bg-bg">
    <CityHero :hero="city.hero" :name="city.name" @buy-guide="onBuyGuide" />

    <CityAbout :about="city.about" :name="city.name" />
    <CityLandmarks :landmarks="city.landmarks" :name="city.name" />
    <CityMap :map="city.map" />
    <CityFigures :figures="city.figures" :name="city.name" />
    <CityExperiences :experiences="city.experiences" :name="city.name" />
    <CityTours :tours="city.tours" :name="city.name" />
    <CityGuides :guides="city.guides" />
    <CityGuideCta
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
