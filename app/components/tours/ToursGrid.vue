<template>
  <div>
    <!-- Loading: skeleton cards keep the grid from collapsing to the empty
         state while a new query is in flight. -->
    <ul
      v-if="loading && !tours.length"
      class="grid gap-5"
      :class="view === 'list' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'"
      aria-hidden="true"
    >
      <li
        v-for="n in 6"
        :key="n"
        class="h-[420px] animate-pulse rounded-card bg-surface shadow-card ring-1 ring-black/5"
      />
    </ul>

    <!-- Grid flows from the logical start (right in RTL); an incomplete last
         row keeps its cards hugging the start edge — never stretched or pushed
         to the end — because CSS grid auto-places without justifying tracks. -->
    <ul
      v-else-if="tours.length"
      class="grid gap-5"
      :class="view === 'list' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'"
    >
      <li v-for="tour in tours" :key="tour.id">
        <TourScheduleCard v-bind="toCardProps(tour)" />
      </li>
    </ul>

    <!-- Empty state -->
    <div
      v-else
      class="flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-border bg-surface px-6 py-16 text-center"
    >
      <AppIcon :path="mdiMapSearchOutline" :size="40" class="text-fg-subtle" />
      <p class="text-lg font-bold text-fg">{{ t("tours.empty_title") }}</p>
      <p class="text-sm text-fg-muted">{{ t("tours.empty_sub") }}</p>
      <NuxtLink
        :to="localePath('/request')"
        class="mt-4 inline-flex items-center rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
      >
        {{ t("tours.empty_cta") }}
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiMapSearchOutline } from "@mdi/js";
import type { TourCardData } from "~/types";

withDefaults(
  defineProps<{
    tours: TourCardData[];
    view: "grid" | "list";
    loading?: boolean;
  }>(),
  { loading: false }
);

const { t, locale } = useI18n();
const localePath = useLocalePath();

// Local date formatter (mirrors HomeTours): render an ISO date in the active
// locale, pass through anything already formatted or unparseable.
function formatDate(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "ar-SA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function toCardProps(tour: TourCardData) {
  const online = tour.attendance?.value === "online";
  return {
    image: tour.image,
    title: tour.title,
    subtitle: tour.subtitle ?? undefined,
    badge: tour.attendance?.label ?? "",
    badgeTone: (online ? "online" : "inperson") as "online" | "inperson",
    date: formatDate(tour.date_from),
    location: tour.location ?? "",
    durationLabel: tour.duration ?? "",
    description: tour.description ?? "",
    price: Number(tour.price) || 0,
    to: localePath(`/tours/${tour.id}`),
  };
}
</script>
