<template>
  <!-- One itinerary stop. The photo leads on the start edge (right in RTL),
       the details follow. -->
  <article
    class="flex flex-col gap-4 rounded-card border p-4 shadow-card transition sm:flex-row sm:items-start sm:gap-5"
    :class="active ? 'border-[1.5px] border-primary bg-primary/[0.03]' : 'border-border bg-surface'"
  >
    <NuxtImg
      v-if="stop.image"
      :src="stop.image"
      :alt="stop.title"
      width="200"
      height="150"
      format="webp"
      loading="lazy"
      class="h-40 w-full shrink-0 rounded-control object-cover sm:h-[150px] sm:w-[200px]"
    />

    <div class="flex min-w-0 flex-1 flex-col gap-2 text-start">
      <!-- Meta: when · how long · where -->
      <div
        v-if="stop.day || stop.duration || stop.area"
        class="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-fg-muted"
      >
        <span
          v-if="stop.day"
          class="rounded-md bg-primary/10 px-2.5 py-0.5 font-semibold text-primary-deep"
          >{{ stop.day }}</span
        >
        <span v-if="stop.duration" class="flex items-center gap-1">
          <AppIcon :path="mdiClockOutline" :size="14" />
          {{ stop.duration }}
        </span>
        <span v-if="stop.area" class="flex items-center gap-1">
          <AppIcon :path="mdiMapMarkerOutline" :size="14" />
          {{ stop.area }}
        </span>
      </div>

      <h3 class="text-base font-bold leading-[30px] text-fg sm:text-lg">{{ stop.title }}</h3>

      <p v-if="stop.desc" class="text-sm leading-6 text-fg-muted">{{ stop.desc }}</p>

      <!-- What the visit includes -->
      <div v-if="stop.includes.length" class="flex flex-wrap items-center gap-2 pt-1">
        <span class="text-xs font-semibold text-fg">{{ t("tours.detail.stop_includes") }}</span>
        <span
          v-for="(item, i) in stop.includes"
          :key="i"
          class="flex items-center gap-1 rounded-md bg-surface-muted px-2.5 py-1 text-xs font-medium text-fg"
        >
          <AppIcon :path="mdiCheck" :size="12" class="text-primary-deep" />
          {{ item }}
        </span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { mdiCheck, mdiClockOutline, mdiMapMarkerOutline } from "@mdi/js";
import type { TourStop } from "~/composables/useTourDetail";

defineProps<{ stop: TourStop; index: number; active?: boolean }>();

const { t } = useI18n();
</script>
