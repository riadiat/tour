<template>
  <section v-if="stats.length" class="grid grid-cols-2 gap-4 lg:grid-cols-3">
    <div
      v-for="(stat, i) in stats"
      :key="i"
      class="flex flex-col items-start gap-0.5 rounded-[20px] border border-border bg-surface p-5 text-start"
    >
      <p class="text-3xl font-bold text-primary-deep">{{ stat.value }}</p>
      <p class="text-sm text-fg-muted">{{ stat.label }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ProfileStat } from "~/composables/useProfile";

defineProps<{ stats: ProfileStat[] }>();
</script>
