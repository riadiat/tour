<template>
  <section id="tour-reviews" class="scroll-mt-24">
    <h2 class="text-2xl font-bold text-fg md:text-3xl">
      {{ t("tours.detail.reviews_title") }}
    </h2>

    <!-- Review cards lead on the start edge; the score summary trails on the
         end edge (left in RTL). -->
    <div class="mt-5 flex flex-col gap-5 lg:flex-row-reverse lg:items-stretch">
      <!-- Summary -->
      <div
        class="flex flex-row items-center justify-center gap-4 rounded-card bg-primary/5 p-6 text-center lg:w-56 lg:shrink-0 lg:flex-col lg:gap-1"
      >
        <span class="text-4xl font-bold text-primary-deep">{{ reviews.average.toFixed(1) }}</span>
        <div>
          <div class="flex justify-center gap-0.5">
            <AppIcon
              v-for="i in 5"
              :key="i"
              :path="i <= Math.round(reviews.average) ? mdiStar : mdiStarOutline"
              :size="16"
              class="text-warning"
            />
          </div>
          <p class="mt-1 text-xs text-fg-muted">
            {{ t("tours.detail.reviews_out_of", { count: reviews.count }) }}
          </p>
        </div>
      </div>

      <!-- Individual reviews -->
      <ul class="grid min-w-0 flex-1 grid-cols-1 gap-5 sm:grid-cols-2">
        <li
          v-for="(review, i) in reviews.items"
          :key="i"
          class="flex flex-col gap-3 rounded-card border border-border bg-surface p-5 text-start"
        >
          <div class="flex gap-0.5">
            <AppIcon
              v-for="s in 5"
              :key="s"
              :path="s <= review.rating ? mdiStar : mdiStarOutline"
              :size="15"
              class="text-warning"
            />
          </div>
          <p class="flex-1 text-sm leading-relaxed text-fg">{{ review.text }}</p>
          <p class="text-xs text-fg-muted">{{ review.name }} · {{ review.date }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiStar, mdiStarOutline } from "@mdi/js";
import type { TourDetail } from "~/composables/useTourDetail";

defineProps<{ reviews: TourDetail["reviews"] }>();

const { t } = useI18n();
</script>
