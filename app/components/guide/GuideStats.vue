<template>
  <section class="grid grid-cols-2 gap-4 lg:grid-cols-4">
    <div
      v-for="(stat, i) in stats"
      :key="i"
      class="flex flex-col items-center gap-1.5 rounded-panel border border-border bg-surface p-5 text-center"
    >
      <p class="text-2xl font-bold sm:text-3xl" :class="toneClass(stat.tone)">
        {{ stat.value }}
      </p>
      <p class="text-sm text-fg-muted">{{ stat.label }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { GuideStat, GuideStatTone } from "~/composables/useGuideDashboard";

defineProps<{ stats: GuideStat[] }>();

function toneClass(tone: GuideStatTone) {
  return {
    earn: "text-primary-deep",
    default: "text-primary-darkest",
    info: "text-info-deep",
    accent: "text-accent-deep",
  }[tone];
}
</script>
