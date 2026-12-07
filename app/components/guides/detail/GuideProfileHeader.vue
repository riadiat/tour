<template>
  <header
    class="flex flex-col gap-6 rounded-card border border-border bg-surface p-5 shadow-card md:flex-row md:items-center md:justify-between md:p-6"
  >
    <!-- Identity leads on the start edge (right in RTL): avatar first, then the
         name/headline/badges beside it. -->
    <div class="flex items-center gap-4 text-start">
      <NuxtImg
        :src="guide.avatar"
        :alt="guide.name"
        width="88"
        height="88"
        format="webp"
        class="h-20 w-20 shrink-0 rounded-full object-cover md:h-[88px] md:w-[88px]"
      />

      <div class="min-w-0">
        <h1 class="text-xl font-bold text-fg md:text-2xl">{{ guide.name }}</h1>
        <p class="mt-1 text-sm text-fg-muted">{{ guide.headline }}</p>

        <!-- Credential badges -->
        <ul class="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <li class="rounded-surface bg-surface-muted px-2.5 py-1 text-fg-muted">
            {{ guide.experience }}
          </li>
          <li
            class="flex items-center gap-1 rounded-surface bg-warning/10 px-2.5 py-1 text-fg"
          >
            <AppIcon :path="mdiStar" :size="14" class="text-warning" />
            <span>{{ guide.rating.toFixed(1) }}</span>
            <span class="text-fg-muted">
              {{ t("guides.detail.reviews_count", { count: guide.reviewsCount }) }}
            </span>
          </li>
          <li
            class="flex items-center gap-1 rounded-surface bg-success/10 px-2.5 py-1 text-success"
          >
            <AppIcon :path="mdiCheckDecagram" :size="14" />
            <span>
              {{ t("guides.detail.license", { no: guide.license }) }} ·
              {{ guide.licenseStatus }}
            </span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Actions trail on the end edge (left in RTL); full width on mobile. -->
    <div class="flex shrink-0 flex-col gap-2.5 md:w-[180px]">
      <button
        type="button"
        class="rounded-control bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        {{ t("guides.detail.book_private") }}
      </button>
      <button
        type="button"
        class="flex items-center justify-center gap-2 rounded-control border border-primary px-5 py-2.5 text-sm font-bold text-primary transition hover:bg-primary/5"
      >
        <AppIcon :path="mdiMessageTextOutline" :size="18" />
        {{ t("guides.detail.message_guide") }}
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { mdiStar, mdiCheckDecagram, mdiMessageTextOutline } from "@mdi/js";
import type { GuideProfile } from "~/composables/useGuideProfile";

defineProps<{ guide: GuideProfile }>();

const { t } = useI18n();
</script>
