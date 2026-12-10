<template>
  <!-- Tinted band to set the "figures" section apart (matches the design). -->
  <section v-if="figures.items.length" class="bg-accent/5">
    <div class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
      <CitySectionHeader
        :title="t('cities.figures.title', { city: name })"
        :subtitle="t('cities.figures.subtitle')"
      />

      <CityFilterChips v-model="selected" :filters="figures.filters" class="mt-6" />

      <ul class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="item in visible" :key="item.id">
          <CityFigureCard :figure="item" />
        </li>

        <!-- Nomination CTA (dashed), always available on the end of the grid. -->
        <li v-if="showSuggest">
          <div
            class="flex h-full flex-col items-center justify-center gap-3 rounded-card border border-dashed border-accent/50 p-6 text-center"
          >
            <h3 class="text-lg font-bold text-accent-deep">
              {{ t("cities.figures.suggest_title") }}
            </h3>
            <p class="text-sm leading-relaxed text-fg-muted">
              {{ t("cities.figures.suggest_body") }}
            </p>
            <button
              type="button"
              class="inline-flex items-center gap-1 text-sm font-semibold text-primary-deep transition hover:text-primary-deep"
            >
              {{ t("cities.figures.suggest_cta") }}
            </button>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CityDetail } from "~/composables/useCityDetail";

const props = defineProps<{ figures: CityDetail["figures"]; name: string }>();
const { t } = useI18n();

const selected = ref("all");

const visible = computed(() =>
  selected.value === "all"
    ? props.figures.items
    : props.figures.items.filter((i) => i.categoryKey === selected.value)
);

// The nomination card belongs to the "pioneers" lane; show it there and on "all".
const showSuggest = computed(
  () => selected.value === "all" || selected.value === "pioneers"
);
</script>
