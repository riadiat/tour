<template>
  <section class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
    <CitySectionHeader
      :title="t('cities.map.title')"
      :subtitle="t('cities.map.subtitle')"
    />

    <!-- Map leads on the start edge (right in RTL) as the first child; the
         filter + list follow on the end edge. Natural flow — no row reversal.
         Stacks on small screens. -->
    <div class="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
      <!-- Decorative map canvas (no live map integration yet) -->
      <div
        class="city-map relative order-2 h-[360px] w-full flex-1 overflow-hidden rounded-card border border-border sm:h-[460px] lg:order-none"
      >
        <div
          aria-hidden="true"
          class="absolute inset-x-0 top-1/2 h-16 -translate-y-1/2 -rotate-6 bg-info/15"
        />
        <span
          v-for="p in map.points"
          :key="p.id"
          class="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-fg shadow-card transition"
          :class="isActive(p.typeKey) ? 'opacity-100' : 'opacity-40'"
          :style="{ insetInlineStart: p.x, top: p.y }"
        >
          {{ p.name }}
          <span class="size-2 rounded-full" :style="{ backgroundColor: dotColor(p.typeKey) }" />
        </span>
      </div>

      <!-- Controls + list (logical end column; shown first on mobile) -->
      <div class="order-1 flex w-full flex-col gap-4 lg:order-none lg:w-[360px] lg:shrink-0">
        <CityFilterChips v-model="selected" :filters="map.filters" tone="brand" />

        <ul class="flex flex-col gap-2.5">
          <li
            v-for="p in map.points"
            :key="p.id"
            class="flex items-center justify-between gap-3 rounded-surface border border-border bg-surface px-4 py-3 text-start transition"
            :class="isActive(p.typeKey) ? 'opacity-100' : 'opacity-40'"
          >
            <div class="flex flex-col">
              <span class="font-bold text-fg">{{ p.name }}</span>
              <span class="text-xs text-fg-subtle">{{ p.type }}</span>
            </div>
            <span
              class="size-2.5 shrink-0 rounded-full"
              :style="{ backgroundColor: dotColor(p.typeKey) }"
            />
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CityDetail } from "~/composables/useCityDetail";

const props = defineProps<{ map: CityDetail["map"] }>();
const { t } = useI18n();

const selected = ref(props.map.filters[0]?.key ?? "landmarks");
const isActive = (key: string) => key === selected.value;

const DOT_COLORS: Record<string, string> = {
  landmarks: "rgb(var(--c-brand))",
  tours: "rgb(var(--c-accent))",
  food: "#8b5cf6",
  stay: "rgb(var(--c-info))",
};
const dotColor = (key: string) => DOT_COLORS[key] ?? "rgb(var(--c-fg-subtle))";
</script>

<style scoped>
.city-map {
  background-color: color-mix(in srgb, rgb(var(--c-brand)) 5%, rgb(var(--c-surface)));
  background-image:
    linear-gradient(rgb(var(--c-border) / 0.8) 1px, transparent 1px),
    linear-gradient(90deg, rgb(var(--c-border) / 0.8) 1px, transparent 1px);
  background-size: 120px 120px;
}
</style>
