<template>
  <section id="tour-places" class="scroll-mt-24">
    <header class="text-start">
      <h2 class="text-2xl font-bold text-fg md:text-3xl">
        {{ t("tours.detail.places_title") }}
      </h2>
      <p class="mt-2 text-fg-muted">{{ t("tours.detail.places_subtitle") }}</p>
    </header>

    <!-- Stops lead on the start edge (right in RTL); the map trails on the end
         edge and sticks while the list scrolls. Stacks on small screens.
         Picking a stop points the map at that place. -->
    <div class="mt-6 flex flex-col gap-5 lg:flex-row lg:items-start">
      <ol class="flex min-w-0 flex-1 flex-col gap-4">
        <li v-for="(stop, i) in stops" :key="i" class="relative">
          <TourStopCard :stop="stop" :index="i" :active="i === active" />
          <!-- Whole-card hit area (a button can't wrap the card's headings). -->
          <button
            type="button"
            class="absolute inset-0 rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            :aria-label="t('tours.detail.map_of', { place: stop.title })"
            :aria-pressed="i === active"
            @click="active = i"
          />
        </li>
      </ol>

      <div class="w-full lg:sticky lg:top-24 lg:w-[340px] lg:shrink-0">
        <div class="overflow-hidden rounded-card border border-border bg-surface">
          <div class="border-b border-border px-4 py-3 text-start">
            <p class="text-sm font-bold text-fg">
              <span class="me-1 text-primary">{{ active + 1 }}.</span>{{ current?.title }}
            </p>
            <p v-if="stops.length > 1" class="mt-0.5 text-xs text-fg-muted">
              {{ t("tours.detail.map_hint") }}
            </p>
          </div>

          <!-- Keyless Google Maps embed of the active stop. Lazy so it costs
               nothing until the section scrolls into view. -->
          <div class="relative h-56 bg-surface-muted sm:h-64">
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

          <div class="p-4">
            <a
              :href="openUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="flex w-full items-center justify-center gap-2 rounded-control border border-border py-2.5 text-sm font-bold text-fg transition hover:border-primary hover:text-primary"
            >
              <AppIcon :path="mdiMapOutline" :size="18" />
              {{ t("tours.detail.view_on_maps") }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiMapOutline } from "@mdi/js";
import type { TourStop } from "~/composables/useTourDetail";

const props = defineProps<{ stops: TourStop[] }>();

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
