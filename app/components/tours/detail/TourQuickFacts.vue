<template>
  <!-- At-a-glance facts bar. 2 columns on phones, 4 across from md up. Each
       chip is centred and direction-agnostic. -->
  <ul class="grid grid-cols-2 gap-3 md:grid-cols-4">
    <li
      v-for="fact in items"
      :key="fact.key"
      class="flex flex-col items-center gap-1.5 rounded-card border border-border bg-surface px-3 py-4 text-center"
    >
      <AppIcon :path="iconFor(fact.key)" :size="22" class="text-primary" />
      <span class="text-xs text-fg-muted">{{ t(`tours.detail.fact_${fact.key}`) }}</span>
      <span class="text-sm font-bold text-fg">{{ fact.value }}</span>
    </li>
  </ul>
</template>

<script setup lang="ts">
import {
  mdiMapMarkerOutline,
  mdiAccountGroupOutline,
  mdiClockOutline,
  mdiCalendarBlankOutline,
} from "@mdi/js";
import type { TourFact } from "~/composables/useTourDetail";

defineProps<{ items: TourFact[] }>();

const { t } = useI18n();

const ICONS: Record<TourFact["key"], string> = {
  destination: mdiMapMarkerOutline,
  seats: mdiAccountGroupOutline,
  duration: mdiClockOutline,
  startDate: mdiCalendarBlankOutline,
};

const iconFor = (key: TourFact["key"]) => ICONS[key];
</script>
