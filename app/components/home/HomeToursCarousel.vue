<template>
  <section v-if="cards.length || emptyText" class="bg-bg py-14 md:py-20" :aria-labelledby="titleId">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <h2
        :id="titleId"
        data-reveal="self"
        class="text-center text-3xl font-extrabold capitalize text-fg md:text-4xl"
      >
        {{ title }}
      </h2>

      <!-- Carousel: swipeable/scroll-snap track with edge arrows on large
           screens. Cards flow from the logical start (right in RTL), so with
           fewer cards than columns they hug the start edge and never drift to
           the end. Arrows sit on the logical start/end sides and are centered
           on the card image (top 200px), so they land correctly in RTL & LTR. -->
      <!-- Empty state (only when the parent opts in via `emptyText`). -->
      <div
        v-if="!cards.length"
        class="mt-10 flex flex-col items-center gap-3 rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center"
      >
        <AppIcon :path="mdiEarth" :size="40" class="text-primary-deep" />
        <p class="max-w-md text-base text-fg-muted">{{ emptyText }}</p>
      </div>

      <div v-else class="relative mt-10 lg:px-16">
        <button
          type="button"
          class="absolute start-0 top-[100px] z-10 hidden -translate-y-1/2 items-center justify-center rounded-2xl bg-primary-fill p-2 text-white shadow-card transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg lg:flex"
          :aria-label="t('home.tours.prev')"
          @click="scroll(-1)"
        >
          <AppIcon :path="mdiChevronRight" :size="20" class="ltr:-scale-x-100" />
        </button>

        <ul
          ref="track"
          data-reveal="stagger"
          class="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2"
        >
          <li
            v-for="card in cards"
            :key="card.key"
            class="w-[82%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] xl:w-[calc((100%-3.75rem)/4)]"
          >
            <TourCard v-bind="card" />
          </li>
        </ul>

        <button
          type="button"
          class="absolute end-0 top-[100px] z-10 hidden -translate-y-1/2 items-center justify-center rounded-2xl bg-primary-fill p-2 text-white shadow-card transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg lg:flex"
          :aria-label="t('home.tours.next')"
          @click="scroll(1)"
        >
          <AppIcon :path="mdiChevronLeft" :size="20" class="ltr:-scale-x-100" />
        </button>
      </div>

      <div class="mt-12 flex justify-center">
        <NuxtLink
          :to="ctaTo"
          class="inline-flex items-center justify-center rounded-card bg-primary-fill px-8 py-4 text-lg font-semibold text-white shadow-card transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {{ ctaLabel }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight, mdiEarth } from "@mdi/js";
import type { TourCardData } from "~/types";

// Shared home carousel of tour cards (used by "top tours" and "tours around
// the world"). Maps raw API tour cards to TourCard props. When empty it hides,
// unless `emptyText` is given — then it renders the section with that message.
const props = defineProps<{
  titleId: string;
  title: string;
  tours: TourCardData[];
  ctaLabel: string;
  ctaTo: string;
  emptyText?: string;
}>();

const { t, locale } = useI18n();
const localePath = useLocalePath();

// Format a date the API may send as an ISO string ("2026-12-15") into the
// active locale; pass through anything that isn't a parseable date untouched.
function formatDate(value?: string | null) {
  if (!value) return undefined;
  // Design shows "18 ديسمبر" — day + month, no year.
  return formatDisplayDate(value, locale.value, { day: "numeric", month: "long" });
}

const cards = computed(() =>
  props.tours.map((tour) => {
    const date = formatDate(tour.date_from);
    const price = tour.price != null && tour.price !== "" ? Number(tour.price) : null;
    return {
      key: String(tour.id),
      image: tour.image,
      badge:
        (typeof tour.category === "string" ? tour.category : tour.category?.label) ??
        tour.attendance?.label ??
        undefined,
      title: tour.title,
      date: date ? t("home.tours.earliest", { date }) : undefined,
      location: [tour.location, tour.duration].filter(Boolean).join(" · ") || undefined,
      seats:
        tour.seats_remaining != null
          ? t("tours.detail.seats_value", { count: tour.seats_remaining }, tour.seats_remaining)
          : undefined,
      // International tours: display-ready visa line ("التأشيرة: حسب الجنسية",
      // "بدون سفر ولا تأشيرة") + a short note ("الطيران غير مشمول · تبدأ من المنامة").
      visa: tour.visa ?? undefined,
      host: tour.note ?? undefined,
      price:
        price != null && !Number.isNaN(price)
          ? `${price.toLocaleString("en-US")} ${t("tours.currency")}`
          : undefined,
      priceUnit: t("tours.per_person"),
      to: localePath(`/tours/${tour.id}`),
    };
  })
);

const track = ref<HTMLElement | null>(null);

// dir = 1 → next (toward end), -1 → previous (toward start). RTL flips the
// physical scroll direction so the logical arrows behave consistently.
function scroll(dir: 1 | -1) {
  const el = track.value;
  if (!el) return;
  const rtl = locale.value !== "en";
  el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: "smooth" });
}
</script>

<style scoped>
/* Hide the scrollbar while keeping the track scrollable/swipeable. */
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
