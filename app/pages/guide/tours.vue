<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader :title="t('guide.tours.title')" :subtitle="t('guide.tours.subtitle')">
      <template #actions>
        <!-- Publishing a private tour has no guide endpoint yet. -->
        <CompanyButton disabled :title="t('guide.modes.soon')">+ {{ t("guide.tours.add") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <!-- Loading (first load only) -->
    <div v-if="pending && !loaded" class="flex flex-col gap-5" aria-busy="true" :aria-label="t('guide.loading')">
      <div class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <div v-for="n in 4" :key="n" class="h-[104px] animate-pulse rounded-card bg-surface-muted" />
      </div>
      <div class="h-11 animate-pulse rounded-[10px] bg-surface-muted" />
      <div class="h-80 animate-pulse rounded-card bg-surface-muted" />
    </div>

    <!-- The endpoint isn't live yet: say so instead of showing an error. -->
    <p
      v-else-if="unavailable"
      class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted"
    >
      {{ t("guide.tours.unavailable") }}
    </p>

    <!-- Error: nothing is shown in place of the real list. -->
    <div
      v-else-if="error && !loaded"
      class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
      role="alert"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.tours.load_error") }}</p>
      <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <template v-else>
      <CompanyStatGrid :stats="kpis" />

      <!-- Filters lead on the start (right); search trails on the end. -->
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <CompanyChipTabs v-model="filter" :options="tabs" shape="rounded" />
        <label class="block w-full lg:w-[280px]">
          <span class="sr-only">{{ t("guide.tours.search") }}</span>
          <input
            v-model="search"
            type="search"
            :placeholder="t('guide.tours.search')"
            class="h-11 w-full rounded-[10px] border border-border bg-surface px-3.5 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
          />
        </label>
      </div>

      <GuideToursTable v-if="visible.length" :rows="visible" />
      <p v-else class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted">
        {{ search.trim() ? t("guide.tours.no_results") : t(`guide.tours.empty.${filter}`) }}
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { GuideTourFilter, GuideTourItem } from "~/composables/useGuideTours";
import type { CompanyStat } from "~/types/company";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const { items, stats, loaded, pending, error, unavailable, refresh } = useGuideTours();

const filter = ref<GuideTourFilter>("all");
const search = ref("");

const tabs = computed<ChipTab<GuideTourFilter>[]>(() => [
  { value: "all", label: t("guide.tours.filters.all"), badge: items.value.length || undefined },
  { value: "own", label: t("guide.tours.filters.own") },
  { value: "company", label: t("guide.tours.filters.company") },
  { value: "drafts", label: t("guide.tours.filters.drafts") },
]);

const kpis = computed<CompanyStat[]>(() => [
  { key: "published", label: t("guide.tours.kpi.published"), value: String(stats.value.published) },
  { key: "month", label: t("guide.tours.kpi.upcoming_month"), value: String(stats.value.upcomingThisMonth) },
  { key: "rating", label: t("guide.tours.kpi.rating"), value: stats.value.avgRating == null ? "—" : stats.value.avgRating.toFixed(1) },
  { key: "bookings", label: t("guide.tours.kpi.bookings"), value: String(stats.value.totalBookings) },
]);

/** "My private tours" leaves drafts to their own tab. */
function inTab(i: GuideTourItem) {
  switch (filter.value) {
    case "own":
      return i.kind === "own" && i.status !== "draft";
    case "company":
      return i.kind === "company";
    case "drafts":
      return i.status === "draft";
    default:
      return true;
  }
}

/** Filter by tab, then by tour name / city / company. */
const visible = computed(() => {
  const q = search.value.trim().toLowerCase();
  return items.value.filter(
    (i) => inTab(i) && (!q || [i.title, i.city, i.company].some((v) => v.toLowerCase().includes(q)))
  );
});

useSeoMeta({ title: () => t("guide.tours.title") });
</script>
