<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
      <!-- Breadcrumb: guides index → this guide. In RTL the chevron points the
           natural reading way via ltr:rotate-180. -->
      <nav class="flex items-center gap-1.5 text-sm text-fg-muted">
        <NuxtLink :to="localePath('/guides')" class="transition hover:text-primary">
          {{ t("guides.detail.breadcrumb") }}
        </NuxtLink>
        <AppIcon :path="mdiChevronLeft" :size="16" class="ltr:rotate-180" />
        <span class="truncate text-fg">{{ guide.name }}</span>
      </nav>

      <GuideProfileHeader :guide="guide" />

      <!-- Main content leads on the start edge (right in RTL); the booking
           sidebar trails on the end edge and sticks on large screens — the same
           layout as the tour-details page. -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div class="flex min-w-0 flex-1 flex-col gap-6">
          <GuideProfileAbout :guide="guide" />
          <GuideProfileTours :guide="guide" />
          <GuideProfileReviews :guide="guide" />
        </div>

        <aside class="w-full lg:sticky lg:top-24 lg:w-[360px] lg:shrink-0">
          <GuideProfileBooking :guide="guide" />
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";
import type { GuideProfile } from "~/composables/useGuideProfile";

defineProps<{ guide: GuideProfile }>();

const { t } = useI18n();
const localePath = useLocalePath();
</script>
