<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
      <!-- Title / breadcrumb -->
      <header class="flex flex-col gap-2 text-start">
        <nav class="flex items-center gap-1.5 text-sm text-fg-muted">
          <NuxtLink :to="localePath('/tours')" class="transition hover:text-primary-deep">
            {{ t("tours.title") }}
          </NuxtLink>
          <AppIcon :path="mdiChevronLeft" :size="16" class="ltr:rotate-180" />
          <span class="truncate text-fg">{{ tour.title }}</span>
        </nav>

        <!-- Category (links to the listing filtered by it) + attendance. -->
        <div v-if="tour.category || tour.attendance" class="flex flex-wrap items-center gap-2">
          <NuxtLink
            v-if="tour.category"
            :to="localePath({ path: '/tours', query: { category: tour.category.value } })"
            class="inline-flex items-center gap-1.5 rounded-surface bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary-deep transition hover:bg-primary/20"
          >
            <AppIcon :path="mdiTagOutline" :size="14" />
            {{ tour.category.label }}
          </NuxtLink>
          <span
            v-if="tour.attendance"
            class="inline-flex items-center rounded-surface px-3 py-1.5 text-xs font-bold"
            :class="
              tour.attendance.value === 'online'
                ? 'bg-warning/15 text-warning-deep'
                : 'bg-surface-muted text-fg-muted'
            "
          >
            {{ tour.attendance.label }}
          </span>
        </div>

        <div class="flex items-start justify-between gap-4">
          <div class="flex min-w-0 flex-col gap-2">
            <h1 class="text-2xl font-bold text-fg md:text-3xl lg:text-4xl">{{ tour.title }}</h1>
            <p v-if="tour.subtitle" class="text-fg-muted">{{ tour.subtitle }}</p>
          </div>
          <TourFavoriteButton :tour-id="tour.id" :initial="tour.isFavorite" />
        </div>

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
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-5">
        <!-- A hairline on the end edge separates the content from the sidebar. -->
        <div
          id="tour-overview"
          class="flex min-w-0 flex-1 scroll-mt-24 flex-col gap-6 lg:border-e lg:border-border lg:py-6 lg:pe-6"
        >
          <TourQuickFacts :items="facts" />
          <TourOverviewCard :about="tour.about" :highlights="tour.highlights" :program="tour.program" />
        </div>

        <aside
          class="flex w-full flex-col gap-5 lg:sticky lg:top-24 lg:w-[400px] lg:shrink-0"
        >
          <TourBookingCard
            v-model:selected-date="selectedDate"
            v-model:type="tourType"
            :id="tour.id"
            :price="tour.price"
            :dates="tour.dates"
            :seats-badge="seatsBadge"
            :free-cancellation-days="tour.freeCancellationDays"
            :private-tour="tour.privateTour"
            :gifts="selectedGifts"
          />
          <TourGuideCard
            v-if="tour.guide"
            :guide="tour.guide"
            :can-choose="!!tour.privateTour"
            @choose-guide="chooseGuide"
          />
        </aside>
      </div>

      <LazyTourPlaces
        hydrate-on-visible
        v-if="tour.stops.length"
        :stops="tour.stops"
        :includes="tour.includes"
      />
      <LazyTourBeforeBooking
        hydrate-on-visible
        :stay="tour.stay"
        :transport="tour.transport"
        :meals="tour.meals"
        :includes="tour.includes"
        :excludes="tour.excludes"
        :meeting="tour.meeting"
        :meeting-link="tour.meetingLink"
        :cancellation="tour.cancellation"
        :requirements="tour.requirements"
      >
        <template v-if="tour.gifts.length" #gifts>
          <TourGifts v-model="giftIds" :gifts="tour.gifts" />
        </template>
      </LazyTourBeforeBooking>
      <LazyTourReviews hydrate-on-visible :tour-id="tour.id" :reviews="tour.reviews" />
      <LazyTourFaq hydrate-on-visible v-if="tour.faqs.length" :faqs="tour.faqs" />
    </div>

    <!-- Related content scoped to the tour's city (GET tours/{id}/related);
         each full-bleed section hides itself when its list is empty. -->
    <LazyTourRelated hydrate-on-visible :tour-id="tour.id" />
  </div>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiStar, mdiMapMarkerOutline, mdiClockOutline, mdiTagOutline } from "@mdi/js";
import type { TourDetail } from "~/composables/useTourDetail";

const props = defineProps<{ tour: TourDetail }>();

const { t } = useI18n();
const localePath = useLocalePath();

// The departure picked in the booking card. Chosen here (not in the card) so
// the facts bar and the card agree from the first SSR paint: `?departure=`
// when checkout sent the visitor back, else the first date with seats left.
const route = useRoute();
const initialDate =
  props.tour.dates.find((d) => d.departure === route.query.departure) ??
  props.tour.dates.find((d) => d.remaining == null || d.remaining > 0) ??
  props.tour.dates[0];
const selectedDate = ref(initialDate?.id ?? "");
const selected = computed(() => props.tour.dates.find((d) => d.id === selectedDate.value) ?? null);

// Shared or private booking (`?type=private` when checkout sent the visitor back).
const tourType = ref<"shared" | "private">(
  props.tour.privateTour && route.query.type === "private" ? "private" : "shared"
);

// Gifts added from the gifts section; priced into the booking card's total.
const giftIds = ref<string[]>(
  String(route.query.gifts ?? "")
    .split(",")
    .filter((id) => props.tour.gifts.some((g) => g.id === id))
);
const selectedGifts = computed(() => props.tour.gifts.filter((g) => giftIds.value.includes(g.id)));

// "Choose another guide": a private tour, then the city's other guides below.
function chooseGuide() {
  tourType.value = "private";
  const list = document.getElementById("tour-related-guides");
  if (list) list.scrollIntoView({ behavior: "smooth", block: "start" });
  else navigateTo(localePath("/guides"));
}

// "Start date" and "seats" describe the selected departure, not the tour's base date.
const facts = computed(() => {
  const dep = selected.value;
  if (!dep) return props.tour.facts;
  return props.tour.facts
    .map((f) =>
      f.key === "startDate" ? { ...f, value: dep.label } : f.key === "seats" ? { ...f, value: dep.seats } : f
    )
    .filter((f) => f.value);
});

const factValue = (key: TourDetail["facts"][number]["key"]) =>
  facts.value.find((f) => f.key === key)?.value ?? "";

const destination = computed(() => factValue("destination"));
const duration = computed(() => factValue("duration"));
const seatsBadge = computed(() => factValue("seats"));
</script>
