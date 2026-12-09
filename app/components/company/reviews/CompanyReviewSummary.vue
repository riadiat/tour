<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ t("company.reviews.distribution") }}</h2>

    <!-- Star value on the start edge, the bar, then its share on the end. -->
    <ul class="flex flex-col gap-3">
      <li v-for="row in distribution" :key="row.stars" class="flex items-center gap-3 text-xs">
        <span class="w-7 shrink-0 font-semibold text-fg">{{ row.stars }} ★</span>
        <CompanyProgressBar :value="row.share" tone="warning" muted class="flex-1" />
        <span class="w-9 shrink-0 text-end text-fg-muted">{{ row.share }}%</span>
      </li>
    </ul>

    <div v-if="praised.length" class="flex flex-col gap-2">
      <h3 class="text-sm font-bold text-fg">{{ t("company.reviews.praised") }}</h3>
      <div class="flex flex-wrap gap-2">
        <CompanyStatusBadge v-for="tag in praised" :key="tag" :label="tag" tone="success" />
      </div>
    </div>

    <div v-if="criticized.length" class="flex flex-col gap-2">
      <h3 class="text-sm font-bold text-fg">{{ t("company.reviews.criticized") }}</h3>
      <div class="flex flex-wrap gap-2">
        <CompanyStatusBadge v-for="tag in criticized" :key="tag" :label="tag" tone="accent" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { RatingBucket } from "~/composables/useCompanyReviews";

defineProps<{ distribution: RatingBucket[]; praised: string[]; criticized: string[] }>();
const { t } = useI18n();
</script>
