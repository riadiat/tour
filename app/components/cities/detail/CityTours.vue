<template>
  <section v-if="tours.length" id="city-tours" class="scroll-mt-24 bg-bg">
    <div class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
      <CitySectionHeader
        :title="t('cities.tours.title', { city: name })"
        :subtitle="t('cities.tours.subtitle')"
      >
        <template #actions>
          <NuxtLink
            :to="localePath('/tours')"
            class="inline-flex items-center gap-1.5 font-semibold text-primary-deep transition hover:text-primary-deep"
          >
            <span>{{ t("cities.view_all") }}</span>
            <AppIcon :path="mdiArrowLeft" :size="18" class="ltr:rotate-180" />
          </NuxtLink>
        </template>
      </CitySectionHeader>

      <ul class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="tour in tours" :key="tour.id">
          <CityTourCard :tour="tour" />
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiArrowLeft } from "@mdi/js";
import type { CityDetail } from "~/composables/useCityDetail";

defineProps<{ tours: CityDetail["tours"]; name: string }>();
const { t } = useI18n();
const localePath = useLocalePath();
</script>
