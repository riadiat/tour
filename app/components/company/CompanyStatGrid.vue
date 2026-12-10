<template>
  <div class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
    <component
      :is="stat.to ? NuxtLink : 'div'"
      v-for="stat in stats"
      :key="stat.key"
      :to="stat.to"
      :class="stat.to && 'rounded-card transition hover:shadow-card focus-visible:shadow-focus-teal focus-visible:outline-none'"
    >
      <CompanyStatCard
        class="h-full"
        :label="stat.label"
        :value="stat.value"
        :caption="stat.caption"
        :tone="stat.tone"
        :caption-class="stat.label ? undefined : '!text-sm !text-fg-muted'"
      />
    </component>
  </div>
</template>

<script setup lang="ts">
import { NuxtLink } from "#components";
import type { CompanyStat } from "~/types/company";

// Responsive row of KPI tiles: 2 → 4 columns.
defineProps<{ stats: CompanyStat[] }>();
</script>
