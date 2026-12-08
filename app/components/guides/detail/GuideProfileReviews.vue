<template>
  <section class="rounded-card border border-border bg-surface p-5 text-start shadow-card md:p-6">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="text-xl font-bold text-fg md:text-2xl">
        {{ t("guides.detail.reviews_title", { name: firstName }) }}
      </h2>
      <p v-if="summary?.average != null" class="flex items-center gap-1 text-sm font-semibold text-fg">
        <AppIcon :path="mdiStar" :size="16" class="text-warning" />
        {{ Number(summary.average).toFixed(1) }}
        <span class="text-fg-muted">
          {{ t("guides.detail.reviews_count", { count: summary.count }, summary.count) }}
        </span>
      </p>
    </div>

    <ul v-if="items.length" class="mt-5 flex flex-col gap-4">
      <li v-for="review in items" :key="review.id" class="rounded-card border border-border bg-surface-muted p-4">
        <div v-if="review.rating" class="flex gap-0.5" :aria-label="String(review.rating)">
          <AppIcon
            v-for="s in 5"
            :key="s"
            :path="s <= review.rating ? mdiStar : mdiStarOutline"
            :size="15"
            class="text-warning"
          />
        </div>
        <p v-if="review.comment" class="mt-2 text-sm leading-relaxed text-fg">{{ review.comment }}</p>
        <p v-if="byline(review)" class="mt-2 text-xs text-fg-muted">{{ byline(review) }}</p>
      </li>
    </ul>
    <p v-else class="mt-4 text-sm text-fg-muted">{{ t("guides.detail.reviews_empty") }}</p>
  </section>
</template>

<script setup lang="ts">
import { mdiStar, mdiStarOutline } from "@mdi/js";
import type { TourReviewItem } from "~/types";
import type { GuideReviewsResponse } from "~/composables/useGuideProfile";

const props = defineProps<{ reviews: GuideReviewsResponse | null; firstName: string }>();

const { t, locale } = useI18n();

const items = computed(() => props.reviews?.data ?? []);
const summary = computed(() => props.reviews?.summary ?? null);

function byline(review: TourReviewItem) {
  return [review.user?.name, formatDisplayDate(review.created_at, locale.value, { month: "long", year: "numeric" })]
    .filter(Boolean)
    .join(" · ");
}
</script>
