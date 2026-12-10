<template>
  <!-- Loading (first load only) -->
  <div v-if="pending && !hasData" class="flex flex-col gap-7" aria-busy="true" :aria-label="t('guide.loading')">
    <div class="h-16 w-2/3 animate-pulse rounded-card bg-surface-muted" />
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div v-for="n in 4" :key="n" class="h-24 animate-pulse rounded-panel bg-surface-muted" />
    </div>
    <div class="h-48 animate-pulse rounded-panel bg-surface-muted" />
  </div>

  <!-- Error: the dashboard couldn't be loaded (403 for a non-approved guide,
       network…). Nothing is shown in place of the real numbers. -->
  <div
    v-else-if="error && !hasData"
    class="flex flex-col items-center gap-4 rounded-panel border border-border bg-surface px-6 py-14 text-center"
    role="alert"
  >
    <p class="text-lg text-fg-muted">{{ t("guide.load_error") }}</p>
    <button
      type="button"
      class="rounded-full bg-primary-fill px-6 py-2.5 font-bold text-white transition hover:opacity-90"
      @click="() => refresh()"
    >
      {{ t("legal.common.retry") }}
    </button>
  </div>

  <div v-else class="flex flex-col gap-7">
    <GuideWelcome :user="dashboard.user" />
    <GuideStats v-if="dashboard.stats.length" :stats="dashboard.stats" />
    <GuideWorkModes :modes="dashboard.workModes" />
    <!-- Needs GET tours/guide/offers (BACKEND DEPENDENCY): hidden until it exists. -->
    <GuideAcceptedOffers v-if="GUIDE_OFFERS_AVAILABLE" />

    <!-- Upcoming (narrow) leads on the start (right); assignments fill the end. -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <GuideUpcoming :tours="dashboard.upcoming" />
      <GuideAssignments class="lg:col-span-2" />
    </div>
  </div>
</template>

<script setup lang="ts">
// Composition root for the guide dashboard content — live data from
// GET tours/guide/dashboard (see useGuideDashboard); each section is its own
// component.
import { GUIDE_OFFERS_AVAILABLE } from "~/composables/useGuideRequests";

const { t } = useI18n();
const { dashboard, loaded: hasData, pending, error, refresh } = useGuideDashboard();
</script>
