<template>
  <section id="tour-places" class="scroll-mt-24 border-t border-border pt-10">
    <header class="text-start">
      <h2 class="text-2xl font-semibold text-fg">
        {{ t("tours.detail.places_title") }}
      </h2>
      <p class="mt-3 text-base text-fg-muted md:text-xl">{{ t("tours.detail.places_subtitle") }}</p>
    </header>

    <!-- What the price covers at every stop (the tour's first inclusions). -->
    <div
      v-if="strip.length"
      class="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-card border border-primary/25 bg-primary/5 px-6 py-[18px]"
    >
      <div class="text-start">
        <p class="text-lg font-bold text-fg">{{ t("tours.detail.trip_includes_title") }}</p>
        <p class="text-meta text-fg-muted">{{ t("tours.detail.trip_includes_sub") }}</p>
      </div>
      <ul class="flex flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <li v-for="(item, i) in strip" :key="i" class="flex items-center gap-2.5">
          <span class="flex size-10 shrink-0 items-center justify-center rounded-tile bg-surface text-primary-deep">
            <AppIcon :path="mdiCheckDecagramOutline" :size="22" />
          </span>
          <span class="text-ui font-semibold text-fg">{{ item }}</span>
        </li>
      </ul>
    </div>

    <!-- Stops lead on the start edge (right in RTL) as a numbered timeline;
         the route map trails on the end edge and sticks while the list
         scrolls. Picking a stop points the map at that place. -->
    <div class="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
      <ol class="flex min-w-0 flex-1 flex-col">
        <li v-for="(stop, i) in stops" :key="i" class="flex gap-4 pb-4 last:pb-0">
          <!-- Timeline indicator: number + connector to the next stop. -->
          <div class="flex shrink-0 flex-col items-center gap-1.5 self-stretch" aria-hidden="true">
            <span
              class="flex size-8 items-center justify-center rounded-full border-[1.5px] border-primary text-sm font-bold"
              :class="i === active ? 'bg-primary-fill text-white' : 'bg-surface text-primary-deep'"
            >
              {{ i + 1 }}
            </span>
            <span v-if="i < stops.length - 1" class="w-0.5 flex-1 bg-primary/35" />
          </div>

          <div class="relative min-w-0 flex-1">
            <TourStopCard :stop="stop" :index="i" :active="i === active" />
            <!-- Whole-card hit area (a button can't wrap the card's headings). -->
            <button
              type="button"
              class="absolute inset-0 rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              :aria-label="t('tours.detail.map_of', { place: stop.title })"
              :aria-pressed="i === active"
              @click="active = i"
            />
          </div>
        </li>
      </ol>

      <div class="w-full lg:sticky lg:top-24 lg:w-[440px] lg:shrink-0">
        <div class="flex flex-col gap-3.5 rounded-card border border-border bg-surface p-4 shadow-card">
          <div class="flex items-center justify-between gap-3">
            <p class="text-lg font-bold text-fg">{{ t("tours.detail.route_title") }}</p>
            <span class="rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary-deep">
              {{ t("tours.detail.stops_count", { count: stops.length }, stops.length) }}
            </span>
          </div>

          <!-- Keyless Google Maps embed of the active stop. Lazy so it costs
               nothing until the section scrolls into view. -->
          <div class="relative h-64 overflow-hidden rounded-control bg-surface-muted sm:h-80 lg:h-[440px]">
            <iframe
              v-if="embedUrl"
              :key="embedUrl"
              :src="embedUrl"
              :title="t('tours.detail.map_of', { place: current?.title ?? '' })"
              class="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen
            />
          </div>

          <a
            :href="openUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="flex w-full items-center justify-center gap-2 rounded-surface border border-primary px-4 py-2.5 text-sm font-semibold text-primary-deep transition hover:bg-primary/5"
          >
            <AppIcon :path="mdiOpenInNew" :size="14" />
            {{ t("tours.detail.view_on_maps") }}
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiCheckDecagramOutline, mdiOpenInNew } from "@mdi/js";
import type { TourStop } from "~/composables/useTourDetail";

const props = withDefaults(defineProps<{ stops: TourStop[]; includes?: string[] }>(), {
  includes: () => [],
});

// The strip shows the tour's headline inclusions (at most four).
const strip = computed(() => props.includes.slice(0, 4));

const { t, locale } = useI18n();

const active = ref(0);
const current = computed(() => props.stops[active.value]);

/**
 * What to put on the map for a stop. The API's `map_link` is usually a Google
 * Maps search URL (`/maps/search/?api=1&query=…`); pull the place out of it —
 * coordinates (`@lat,lng` or `ll=`) win, then `query`/`q`, then the `/place/`
 * segment — and fall back to the stop's own name.
 */
function placeQuery(stop?: TourStop): string {
  if (!stop) return "";
  const link = stop.mapLink?.trim();
  if (link) {
    try {
      const url = new URL(link);
      const at = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
      if (at) return `${at[1]},${at[2]}`;
      const q =
        url.searchParams.get("ll") ||
        url.searchParams.get("query") ||
        url.searchParams.get("q") ||
        url.searchParams.get("destination");
      if (q) return q;
      const place = url.pathname.match(/\/place\/([^/]+)/);
      if (place) return decodeURIComponent(place[1]!.replace(/\+/g, " "));
    } catch {
      // Not a URL — treat the raw value as the place itself.
      return link;
    }
  }
  return stop.title;
}

const query = computed(() => placeQuery(current.value));

const embedUrl = computed(() =>
  query.value
    ? `https://maps.google.com/maps?q=${encodeURIComponent(query.value)}&hl=${locale.value}&z=14&output=embed`
    : ""
);

// Prefer the API's own link (it may be a precise place/short link); otherwise
// a search for the same place.
const openUrl = computed(
  () =>
    current.value?.mapLink ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query.value)}`
);

// A new tour (client-side nav between tours) starts back on the first stop.
watch(
  () => props.stops,
  () => (active.value = 0)
);
</script>
