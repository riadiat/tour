<template>
  <div class="rounded-card border border-border bg-surface p-5">
    <p class="text-sm font-bold text-fg-muted">{{ t("tours.detail.guide_title") }}</p>

    <!-- Identity row: text leads on the start edge, avatar on the end. -->
    <div class="mt-3 flex items-start justify-between gap-3">
      <div class="min-w-0 text-start">
        <p class="truncate text-base font-bold text-fg">{{ guide.name }}</p>
        <p class="mt-0.5 text-xs text-fg-muted">{{ guide.meta }}</p>
      </div>
      <NuxtImg
        v-if="guide.image"
        :src="guide.image"
        :alt="guide.name"
        width="56"
        height="56"
        format="webp"
        loading="lazy"
        class="h-14 w-14 shrink-0 rounded-full object-cover"
      />
    </div>

    <!-- Rating + license (each part shows only when the data is present). -->
    <p
      v-if="guide.rating > 0 || guide.license"
      class="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-fg-muted"
    >
      <template v-if="guide.rating > 0">
        <AppIcon :path="mdiStar" :size="15" class="text-warning" />
        <span class="font-bold text-fg">{{ guide.rating.toFixed(1) }}</span>
        <span v-if="guide.reviews > 0">{{
          t("tours.detail.guide_reviews", { count: guide.reviews })
        }}</span>
      </template>
      <span v-if="guide.rating > 0 && guide.license">·</span>
      <span v-if="guide.license">{{ t("tours.detail.guide_license", { no: guide.license }) }}</span>
    </p>

    <button
      type="button"
      class="mt-4 w-full rounded-control border border-border py-2.5 text-sm font-bold text-fg transition hover:border-primary hover:text-primary"
    >
      {{ t("tours.detail.guide_contact") }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { mdiStar } from "@mdi/js";
import type { TourGuide } from "~/composables/useTourDetail";

defineProps<{ guide: TourGuide }>();

const { t } = useI18n();
</script>
