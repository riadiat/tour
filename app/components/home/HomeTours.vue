<template>
  <section class="bg-bg py-14 md:py-20" aria-labelledby="home-tours-title">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <h2
        id="home-tours-title"
        class="text-center text-3xl font-extrabold capitalize text-fg md:text-4xl"
      >
        {{ t("home.tours.title") }}
      </h2>

      <!-- Carousel: swipeable/scroll-snap track with edge arrows on large
           screens. Arrows sit on the logical start/end sides so they land
           correctly in both RTL and LTR. -->
      <div class="relative mt-10 lg:px-16">
        <button
          type="button"
          class="absolute start-0 top-1/2 z-10 hidden -translate-y-1/2 rounded-2xl bg-primary p-2 text-white shadow-card transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg lg:flex"
          :aria-label="t('home.tours.prev')"
          @click="scroll(-1)"
        >
          <AppIcon :path="mdiChevronRight" :size="20" />
        </button>

        <ul
          ref="track"
          class="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2"
        >
          <li
            v-for="tour in tours"
            :key="tour.key"
            class="w-[86%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
          >
            <TourCard v-bind="tour" />
          </li>
        </ul>

        <button
          type="button"
          class="absolute end-0 top-1/2 z-10 hidden -translate-y-1/2 rounded-2xl bg-primary p-2 text-white shadow-card transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg lg:flex"
          :aria-label="t('home.tours.next')"
          @click="scroll(1)"
        >
          <AppIcon :path="mdiChevronLeft" :size="20" />
        </button>
      </div>

      <div class="mt-12 flex justify-center">
        <NuxtLink
          :to="localePath('/tours')"
          class="inline-flex items-center justify-center rounded-card bg-primary px-8 py-4 text-lg font-semibold text-white shadow-card transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {{ t("home.tours.cta") }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight } from "@mdi/js";

const { t, locale } = useI18n();
const localePath = useLocalePath();

// Structure (key/image/attendees) lives in code; all copy is localized from
// `home.tours.items.*`. Swap this for API data later without touching TourCard.
const SOURCE = [
  { key: "kuwait", image: "/images/tours/kuwait.png", attendees: 557878 },
  { key: "cairo", image: "/images/tours/cairo.png", attendees: 557878 },
  { key: "riyadh", image: "/images/tours/riyadh.png", attendees: 557878 },
] as const;

const tours = computed(() =>
  SOURCE.map((s) => ({
    key: s.key,
    image: s.image,
    badge: t("home.tours.badge_inperson"),
    title: t(`home.tours.items.${s.key}.title`),
    subtitle: t(`home.tours.items.${s.key}.subtitle`),
    date: t(`home.tours.items.${s.key}.date`),
    location: t(`home.tours.items.${s.key}.location`),
    attendees: t("home.tours.attendees", {
      count: s.attendees.toLocaleString("en-US"),
    }),
    description: t(`home.tours.items.${s.key}.description`),
  }))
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
