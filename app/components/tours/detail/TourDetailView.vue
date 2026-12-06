<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
      <!-- Title / breadcrumb -->
      <header class="flex flex-col gap-2 text-start">
        <nav class="flex items-center gap-1.5 text-sm text-fg-muted">
          <NuxtLink :to="localePath('/tours')" class="transition hover:text-primary">
            {{ t("tours.title") }}
          </NuxtLink>
          <AppIcon :path="mdiChevronLeft" :size="16" class="ltr:rotate-180" />
          <span class="truncate text-fg">{{ tour.title }}</span>
        </nav>

        <h1 class="text-2xl font-bold text-fg md:text-3xl lg:text-4xl">{{ tour.title }}</h1>
        <p v-if="tour.subtitle" class="text-fg-muted">{{ tour.subtitle }}</p>

        <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-fg-muted">
          <span v-if="tour.reviews.count" class="flex items-center gap-1.5">
            <AppIcon :path="mdiStar" :size="16" class="text-warning" />
            <span class="font-bold text-fg">{{ tour.reviews.average.toFixed(1) }}</span>
            ({{ tour.reviews.count }})
          </span>
          <span v-if="destination" class="flex items-center gap-1.5">
            <AppIcon :path="mdiMapMarkerOutline" :size="16" />
            {{ destination }}
          </span>
          <span v-if="duration" class="flex items-center gap-1.5">
            <AppIcon :path="mdiClockOutline" :size="16" />
            {{ duration }}
          </span>
        </div>
      </header>

      <TourGallery :images="tour.gallery" :total="tour.totalPhotos" :alt="tour.title" />

      <!-- Main (facts + overview) leads on the start edge (right in RTL); the
           booking sidebar trails on the end edge and sticks on large screens. -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div id="tour-overview" class="flex min-w-0 flex-1 scroll-mt-24 flex-col gap-6">
          <TourQuickFacts :items="tour.facts" />
          <TourOverviewCard :about="tour.about" :highlights="tour.highlights" />
        </div>

        <aside
          class="flex w-full flex-col gap-5 lg:sticky lg:top-24 lg:w-[360px] lg:shrink-0"
        >
          <TourBookingCard
            :id="tour.id"
            :price="tour.price"
            :dates="tour.dates"
            :seats-badge="seatsBadge"
          />
          <TourGuideCard v-if="tour.guide" :guide="tour.guide" />
        </aside>
      </div>

      <TourPlaces v-if="tour.stops.length" :stops="tour.stops" />
      <TourBeforeBooking
        :stay="tour.stay"
        :transport="tour.transport"
        :meals="tour.meals"
        :includes="tour.includes"
        :excludes="tour.excludes"
        :meeting="tour.meeting"
        :cancellation="tour.cancellation"
      />
      <TourReviews :tour-id="tour.id" :reviews="tour.reviews" />
      <TourFaq v-if="tour.faqs.length" :faqs="tour.faqs" />
    </div>

    <!-- Related content scoped to the tour's city (GET tours/{id}/related);
         each full-bleed section hides itself when its list is empty. -->
    <TourRelated :tour-id="tour.id" />
  </div>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiStar, mdiMapMarkerOutline, mdiClockOutline } from "@mdi/js";
import type { TourDetail } from "~/composables/useTourDetail";

const props = defineProps<{ tour: TourDetail }>();

const { t } = useI18n();
const localePath = useLocalePath();

const factValue = (key: TourDetail["facts"][number]["key"]) =>
  props.tour.facts.find((f) => f.key === key)?.value ?? "";

const destination = computed(() => factValue("destination"));
const duration = computed(() => factValue("duration"));
const seatsBadge = computed(() => factValue("seats"));
</script>
