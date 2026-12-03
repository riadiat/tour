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
           screens. Cards flow from the logical start (right in RTL), so with
           fewer cards than columns they hug the start edge and never drift to
           the end. Arrows sit on the logical start/end sides and are centered
           on the card image (top 200px), so they land correctly in RTL & LTR. -->
      <div class="relative mt-10 lg:px-16">
        <button
          type="button"
          class="absolute start-0 top-[100px] z-10 hidden -translate-y-1/2 items-center justify-center rounded-2xl bg-primary p-2 text-white shadow-card transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg lg:flex"
          :aria-label="t('home.tours.prev')"
          @click="scroll(-1)"
        >
          <AppIcon :path="mdiChevronRight" :size="20" />
        </button>

        <ul
          ref="track"
          class="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2"
        >
          <li
            v-for="tour in tours"
            :key="tour.key"
            class="w-[82%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] xl:w-[calc((100%-3.75rem)/4)]"
          >
            <TourCard v-bind="tour" />
          </li>
        </ul>

        <button
          type="button"
          class="absolute end-0 top-[100px] z-10 hidden -translate-y-1/2 items-center justify-center rounded-2xl bg-primary p-2 text-white shadow-card transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg lg:flex"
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

// Live "featured tours" from GET /api/v1/tours/home (`featured_tours`), falling
// back to the localized sample set when the endpoint is unavailable.
const { data: home } = useToursHome();

// Format a date the API may send as an ISO string ("2026-12-15") into the
// active locale; pass through anything that isn't a parseable date untouched.
function formatDate(value?: string | null) {
  if (!value) return undefined;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "ar-SA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

const SOURCE = [
  { key: "kuwait", image: "/tours/kuwait.png", attendees: 557878 },
  { key: "cairo", image: "/tours/cairo.png", attendees: 557878 },
  { key: "riyadh", image: "/tours/riyadh.png", attendees: 557878 },
] as const;

const tours = computed(() => {
  const featured = home.value?.featured_tours;
  if (featured?.length) {
    return featured.map((tour) => ({
      key: String(tour.id),
      image: tour.image,
      badge: tour.attendance?.label ?? undefined,
      title: tour.title,
      subtitle: tour.subtitle ?? undefined,
      date: formatDate(tour.date_from),
      location: tour.location ?? undefined,
      attendees:
        tour.attendees_count != null
          ? t("home.tours.attendees", { count: tour.attendees_count.toLocaleString("en-US") })
          : undefined,
      description: tour.description ?? undefined,
      to: localePath(`/tours/${tour.id}`),
    }));
  }

  return SOURCE.map((s) => ({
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
    to: localePath(`/tours/${s.key}`),
  }));
});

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
