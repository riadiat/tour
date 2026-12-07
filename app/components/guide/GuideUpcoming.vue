<template>
  <section class="rounded-[20px] border border-border bg-surface p-5 sm:p-6">
    <h2 class="pb-2 text-xl font-bold text-primary-darkest text-start">
      {{ t("guide.upcoming_title") }}
    </h2>

    <p v-if="!tours.length" class="py-4 text-sm text-fg-muted">{{ t("guide.upcoming_empty") }}</p>

    <ul v-else class="divide-y divide-border">
      <li
        v-for="(tour, i) in tours"
        :key="i"
        class="flex items-start justify-between gap-3 py-4"
      >
        <!-- Title + meta lead on the start (right); date trails on the end. -->
        <div class="min-w-0 text-start">
          <h3 class="font-bold text-primary-darkest">{{ tour.title }}</h3>
          <p class="mt-1 text-sm text-fg-muted">{{ tour.meta }}</p>
        </div>
        <span class="shrink-0 text-sm font-semibold text-primary-deep">
          {{ tour.date }}
        </span>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { GuideUpcomingTour } from "~/composables/useGuideDashboard";

defineProps<{ tours: GuideUpcomingTour[] }>();

const { t } = useI18n();
</script>
