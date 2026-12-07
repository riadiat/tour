<template>
  <div class="relative" :aria-busy="loading">
    <!-- First load: card-shaped skeletons in the active layout, so the page
         holds its final shape instead of flashing the empty state. -->
    <ul
      v-if="loading && !tours.length"
      class="grid gap-5"
      :class="gridClass"
    >
      <li v-for="n in skeletonCount" :key="n">
        <TourScheduleCardSkeleton />
      </li>
      <li class="sr-only" role="status">{{ t("tours.loading") }}</li>
    </ul>

    <!-- Results. While a new query is in flight the previous page stays on
         screen, dimmed and inert, with a thin progress bar on top: no jump to
         skeletons on every filter click. -->
    <div v-else-if="tours.length" class="relative">
      <div
        v-if="loading"
        class="absolute inset-x-0 -top-3 z-10 h-0.5 overflow-hidden rounded-full bg-primary/15"
        role="status"
        :aria-label="t('tours.loading')"
      >
        <span class="tours-progress block h-full w-1/3 rounded-full bg-primary" />
      </div>

      <!-- Refresh failed but the last results are still useful: keep them and
           offer a retry inline rather than wiping the page. -->
      <div
        v-if="error && !loading"
        class="mb-4 flex flex-wrap items-center gap-3 rounded-card border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger-deep"
        role="alert"
      >
        <AppIcon :path="mdiAlertCircleOutline" :size="20" class="shrink-0" />
        <span class="flex-1">{{ t("tours.error_inline") }}</span>
        <button
          type="button"
          class="font-semibold underline-offset-4 hover:underline"
          @click="emit('retry')"
        >
          {{ t("tours.retry") }}
        </button>
      </div>

      <!-- Grid flows from the logical start (right in RTL); an incomplete last
           row keeps its cards hugging the start edge — never stretched or pushed
           to the end — because CSS grid auto-places without justifying tracks. -->
      <!-- Keyed on the result ids: a new page/filter result re-mounts the list,
           replaying the staggered entrance (same rise-in as the home page). -->
      <ul
        :key="resultsKey"
        class="stagger-in grid gap-5 transition-opacity duration-200"
        :class="[gridClass, loading && 'pointer-events-none opacity-50']"
      >
        <li v-for="tour in tours" :key="tour.id">
          <TourScheduleCard v-bind="toCardProps(tour)" />
        </li>
      </ul>
    </div>

    <!-- Error with nothing to show: explain and let the user retry. -->
    <div
      v-else-if="error"
      class="flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-danger/40 bg-surface px-6 py-16 text-center"
      role="alert"
    >
      <span class="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-danger/10 text-danger-deep">
        <AppIcon :path="mdiCloudAlertOutline" :size="32" />
      </span>
      <p class="text-lg font-bold text-fg">{{ t("tours.error_title") }}</p>
      <p class="max-w-sm text-sm text-fg-muted">{{ t("tours.error_sub") }}</p>
      <button
        type="button"
        class="mt-4 inline-flex items-center gap-2 rounded-control bg-primary-fill px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-fill-hover"
        @click="emit('retry')"
      >
        <AppIcon :path="mdiRefresh" :size="18" />
        {{ t("tours.retry") }}
      </button>
    </div>

    <!-- Empty: filters narrowed it to nothing → offer to clear them first;
         genuinely no tours scheduled → point to a custom trip request. -->
    <div
      v-else
      class="flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-border bg-surface px-6 py-16 text-center"
      role="status"
    >
      <span class="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary-deep">
        <AppIcon :path="filtered ? mdiMapSearchOutline : mdiCalendarBlankOutline" :size="32" />
      </span>
      <p class="text-lg font-bold text-fg">
        {{ filtered ? t("tours.empty_title") : t("tours.empty_none_title") }}
      </p>
      <p class="max-w-sm text-sm text-fg-muted">
        {{ filtered ? t("tours.empty_sub") : t("tours.empty_none_sub") }}
      </p>
      <div class="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          v-if="filtered"
          type="button"
          class="inline-flex items-center gap-2 rounded-control bg-primary-fill px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-fill-hover"
          @click="emit('clear')"
        >
          <AppIcon :path="mdiFilterRemoveOutline" :size="18" />
          {{ t("tours.empty_clear") }}
        </button>
        <NuxtLink
          :to="localePath('/request')"
          class="inline-flex items-center rounded-control px-5 py-2.5 text-sm font-semibold transition"
          :class="
            filtered
              ? 'border border-border text-fg hover:border-primary hover:text-primary'
              : 'bg-primary-fill text-white hover:bg-primary-fill-hover'
          "
        >
          {{ t("tours.empty_cta") }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  mdiAlertCircleOutline,
  mdiCalendarBlankOutline,
  mdiCloudAlertOutline,
  mdiFilterRemoveOutline,
  mdiMapSearchOutline,
  mdiRefresh,
} from "@mdi/js";
import type { TourCardData } from "~/types";

const props = withDefaults(
  defineProps<{
    tours: TourCardData[];
    view: "grid" | "list";
    loading?: boolean;
    /** Whether the last request failed. */
    error?: boolean;
    /** Whether any filter/search is narrowing the results (drives the empty copy). */
    filtered?: boolean;
    /** How many placeholders to render on first load (one page's worth). */
    skeletonCount?: number;
  }>(),
  { loading: false, error: false, filtered: false, skeletonCount: 6 }
);

const emit = defineEmits<{ retry: []; clear: [] }>();

const gridClass = computed(() =>
  props.view === "list" ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
);

const resultsKey = computed(() => props.tours.map((tour) => tour.id).join(","));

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

<style scoped>
/* Indeterminate bar: slides along the inline axis; mirrored for RTL. */
.tours-progress {
  animation: tours-progress 1.1s ease-in-out infinite;
}
[dir="rtl"] .tours-progress {
  animation-name: tours-progress-rtl;
}
@keyframes tours-progress {
  from { transform: translateX(-100%); }
  to { transform: translateX(300%); }
}
@keyframes tours-progress-rtl {
  from { transform: translateX(100%); }
  to { transform: translateX(-300%); }
}
@media (prefers-reduced-motion: reduce) {
  .tours-progress { animation: none; width: 100%; opacity: 0.6; }
}
</style>
