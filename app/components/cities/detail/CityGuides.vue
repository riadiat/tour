<template>
  <section class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
    <CitySectionHeader :title="t('cities.guides.title')">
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
      <li v-for="guide in guides" :key="guide.id">
        <CityGuideCard :guide="guide" />
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { mdiArrowLeft } from "@mdi/js";
import type { CityDetail } from "~/composables/useCityDetail";

defineProps<{ guides: CityDetail["guides"] }>();
const { t } = useI18n();
const localePath = useLocalePath();
</script>
