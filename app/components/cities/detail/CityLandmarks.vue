<template>
  <section v-if="landmarks.items.length" class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
    <CitySectionHeader
      :title="t('cities.landmarks.title', { city: name })"
      :subtitle="t('cities.landmarks.subtitle')"
    />

    <CityFilterChips
      v-model="selected"
      :filters="landmarks.filters"
      class="mt-6"
    />

    <ul class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <li v-for="item in visible" :key="item.id">
        <CityLandmarkCard :landmark="item" />
      </li>
    </ul>

    <p v-if="!visible.length" class="mt-8 text-center text-fg-muted">
      {{ t("cities.empty") }}
    </p>
  </section>
</template>

<script setup lang="ts">
import type { CityDetail } from "~/composables/useCityDetail";

const props = defineProps<{ landmarks: CityDetail["landmarks"]; name: string }>();
const { t } = useI18n();

const selected = ref("all");

const visible = computed(() =>
  selected.value === "all"
    ? props.landmarks.items
    : props.landmarks.items.filter((i) => i.categoryKey === selected.value)
);
</script>
