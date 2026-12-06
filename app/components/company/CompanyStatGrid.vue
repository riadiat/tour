<template>
  <div class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
    <CompanyStatCard
      v-for="stat in stats"
      :key="stat.key"
      :label="stat.label"
      :value="stat.value"
      :caption="stat.caption"
      :tone="stat.tone"
      :caption-class="stat.label ? undefined : '!text-sm !text-fg-muted'"
    />
  </div>
</template>

<script setup lang="ts">
import type { CompanyStat } from "~/types/company";

// Responsive row of KPI tiles: 2 → 4 columns.
defineProps<{ stats: CompanyStat[] }>();
</script>
