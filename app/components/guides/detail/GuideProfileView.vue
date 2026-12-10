<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
      <!-- Breadcrumb: guides index → this guide. In RTL the chevron points the
           natural reading way via ltr:rotate-180. -->
      <nav class="flex items-center gap-1.5 text-sm text-fg-muted">
        <NuxtLink :to="localePath('/guides')" class="transition hover:text-primary-deep">
          {{ t("guides.detail.breadcrumb") }}
        </NuxtLink>
        <AppIcon :path="mdiChevronLeft" :size="16" class="ltr:rotate-180" />
        <span class="truncate text-fg">{{ guide.name }}</span>
      </nav>

      <GuideProfileHeader :guide="guide" :can-book="hasBooking" />

      <!-- Main content leads on the start edge (right in RTL); the booking
           sidebar trails on the end edge and sticks on large screens — the same
           layout as the tour-details page. It only exists when the guide
           offers private guiding (`booking` is null otherwise). -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div class="flex min-w-0 flex-1 flex-col gap-6">
          <GuideProfileAbout :guide="guide" :first-name="firstName" />
          <GuideProfileTours :tours="guide.tours" :first-name="firstName" />
          <GuideProfileReviews :reviews="reviews" :first-name="firstName" />
        </div>

        <aside v-if="hasBooking" id="guide-booking" class="w-full scroll-mt-24 lg:sticky lg:top-24 lg:w-[360px] lg:shrink-0">
          <GuideProfileBooking :options="guide.booking!.options" />
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";
import type { ApiGuideProfile, GuideReviewsResponse } from "~/composables/useGuideProfile";

const props = defineProps<{ guide: ApiGuideProfile; reviews: GuideReviewsResponse | null }>();

const { t } = useI18n();
const localePath = useLocalePath();

/** First name for the "عن لمى" / "جولات لمى" headings. */
const firstName = computed(() => props.guide.name.trim().split(/\s+/)[0] ?? props.guide.name);
const hasBooking = computed(() => !!props.guide.booking?.options?.length);
</script>
