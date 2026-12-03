<template>
  <div>
    <!-- Grid flows from the logical start (right in RTL); an incomplete last
         row keeps its cards hugging the start edge — never stretched or pushed
         to the end — because CSS grid auto-places without justifying tracks. -->
    <ul
      v-if="tours.length"
      class="grid gap-5"
      :class="
        view === 'list'
          ? 'grid-cols-1'
          : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
      "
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiMapSearchOutline } from "@mdi/js";
import type { CatalogTour } from "~/composables/useToursCatalog";

defineProps<{
  tours: CatalogTour[];
  view: "grid" | "list";
}>();

const { t } = useI18n();
const localePath = useLocalePath();
const { formatDate } = useToursCatalog();

function toCardProps(tour: CatalogTour) {
  return {
    image: tour.image,
    title: t(`tours.samples.${tour.id}.title`),
    subtitle: t(`tours.samples.${tour.id}.subtitle`),
    badge: t(`tours.options.attendance.${tour.attendance}`),
    badgeTone: tour.attendance,
    date: formatDate(tour.date),
    location: t(`tours.samples.${tour.id}.location`),
    durationLabel: t(`tours.options.duration.${tour.duration}`),
    description: t(`tours.samples.${tour.id}.description`),
    price: tour.priceFrom,
    to: localePath(`/tours/${tour.id}`),
  };
}
</script>
