<template>
  <div class="rounded-card border border-border bg-surface px-5 py-5 md:px-6">
    <p class="text-start text-ui font-bold text-fg">{{ t("tours.detail.guide_title") }}</p>

    <!-- Identity row: avatar leads on the start edge, details follow. -->
    <div class="mt-3 flex items-center gap-3">
      <NuxtImg
        v-if="guide.image"
        :src="guide.image"
        :alt="guide.name"
        width="52"
        height="52"
        format="webp"
        loading="lazy"
        class="size-[52px] shrink-0 rounded-full object-cover"
      />
      <div class="flex min-w-0 flex-col gap-0.5 text-start">
        <p class="truncate text-lead font-bold text-fg">{{ guide.name }}</p>
        <p v-if="guide.meta" class="text-meta text-fg-muted">{{ guide.meta }}</p>
        <!-- Rating + license (each part shows only when the data is present). -->
        <p
          v-if="guide.rating > 0 || guide.license"
          class="flex flex-wrap items-center gap-x-1 text-meta font-semibold text-warning-deep"
        >
          <template v-if="guide.rating > 0">
            <AppIcon :path="mdiStar" :size="14" />
            <span>{{ guide.rating.toFixed(1) }}</span>
            <span v-if="guide.reviews > 0">{{
              t("tours.detail.guide_reviews", { count: guide.reviews })
            }}</span>
          </template>
          <span v-if="guide.rating > 0 && guide.license">·</span>
          <span v-if="guide.license">{{ t("tours.detail.guide_license", { no: guide.license }) }}</span>
        </p>
      </div>
    </div>

    <button
      type="button"
      class="mt-3 w-full rounded-tile border border-fg-subtle/50 py-2.5 text-sm font-semibold text-fg transition hover:border-primary hover:text-primary-deep"
    >
      {{ t("tours.detail.guide_contact") }}
    </button>
    <!-- Private tours let the visitor pick their own guide. -->
    <button
      v-if="canChoose"
      type="button"
      class="mt-3 w-full rounded-tile border border-dashed border-primary py-2.5 text-sm font-semibold text-primary-deep transition hover:bg-primary/5"
      @click="$emit('chooseGuide')"
    >
      {{ t("tours.detail.guide_choose_other") }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { mdiStar } from "@mdi/js";
import type { TourGuide } from "~/composables/useTourDetail";

defineProps<{ guide: TourGuide; canChoose?: boolean }>();
defineEmits<{ chooseGuide: [] }>();

const { t } = useI18n();
</script>
