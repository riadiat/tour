<template>
  <section id="tour-places" class="scroll-mt-24">
    <header class="text-start">
      <h2 class="text-2xl font-bold text-fg md:text-3xl">
        {{ t("tours.detail.places_title") }}
      </h2>
      <p class="mt-2 text-fg-muted">{{ t("tours.detail.places_subtitle") }}</p>
    </header>

    <!-- Stops lead on the start edge (right in RTL); the route map trails on the
         end edge and sticks while the list scrolls. Stacks on small screens. -->
    <div class="mt-6 flex flex-col gap-5 lg:flex-row lg:items-start">
      <ol class="flex min-w-0 flex-1 flex-col gap-4">
        <li v-for="(stop, i) in stops" :key="i">
          <TourStopCard :stop="stop" :index="i" :active="i === 0" />
        </li>
      </ol>

      <div class="w-full lg:sticky lg:top-24 lg:w-[340px] lg:shrink-0">
        <div class="overflow-hidden rounded-card border border-border bg-surface">
          <p class="border-b border-border px-4 py-3 text-sm font-bold text-fg">
            {{ t("tours.detail.route_title") }}
          </p>

          <!-- Lightweight route illustration (no live map integration yet):
               a tinted canvas with a dashed path through numbered pins. -->
          <div class="route-map relative h-56 sm:h-64">
            <svg
              class="absolute inset-0 h-full w-full"
              viewBox="0 0 340 260"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M60 60 L150 110 L110 180 L250 200"
                stroke="rgb(var(--c-brand))"
                stroke-width="2.5"
                stroke-dasharray="6 6"
                stroke-linecap="round"
              />
            </svg>
            <span
              v-for="(pin, i) in pins"
              :key="i"
              class="absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-xs font-bold text-white shadow-card ring-2 ring-surface"
              :style="{ left: pin.x, top: pin.y }"
            >
              {{ i + 1 }}
            </span>
          </div>

          <div class="p-4">
            <a
              :href="mapsUrl"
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

defineProps<{ stops: TourStop[] }>();

const { t } = useI18n();

// Pin coordinates mirror the SVG path above (percentages keep them aligned as
// the box resizes).
const pins = [
  { x: "18%", y: "23%" },
  { x: "44%", y: "42%" },
  { x: "32%", y: "69%" },
  { x: "74%", y: "77%" },
];

const mapsUrl = "https://www.google.com/maps/search/?api=1&query=Diriyah+Riyadh";
</script>

<style scoped>
.route-map {
  background-color: color-mix(in srgb, rgb(var(--c-brand)) 6%, rgb(var(--c-surface)));
  background-image:
    linear-gradient(rgb(var(--c-border) / 0.6) 1px, transparent 1px),
    linear-gradient(90deg, rgb(var(--c-border) / 0.6) 1px, transparent 1px);
  background-size: 28px 28px;
}
</style>
