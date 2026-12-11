<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('guide.requests.title')" :subtitle="t('guide.requests.subtitle')" />

    <!-- Loading (first load only) -->
    <div v-if="pending && !loaded" class="flex flex-col gap-5" aria-busy="true" :aria-label="t('guide.loading')">
      <div class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <div v-for="n in 4" :key="n" class="h-[104px] animate-pulse rounded-card bg-surface-muted" />
      </div>
      <div class="h-11 animate-pulse rounded-tile bg-surface-muted" />
      <div class="h-80 animate-pulse rounded-card bg-surface-muted" />
    </div>

    <!-- Error: nothing is shown in place of the real list. -->
    <div
      v-else-if="error && !loaded"
      class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
      role="alert"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.requests.load_error") }}</p>
      <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <template v-else>
      <CompanyStatGrid :stats="kpis" />

      <!-- Filters lead on the start (right); search trails on the end. -->
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <CompanyChipTabs v-model="filter" :options="tabs" shape="rounded" />
        <label class="block w-full lg:w-[280px]">
          <span class="sr-only">{{ t("guide.requests.search") }}</span>
          <input
            v-model="search"
            type="search"
            :placeholder="t('guide.requests.search')"
            class="h-11 w-full rounded-tile border border-border bg-surface px-3.5 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
          />
        </label>
      </div>

      <div v-if="pending && loaded" class="h-80 animate-pulse rounded-card bg-surface-muted" aria-busy="true" />
      <GuideRequestsTable v-else-if="visible.length" :rows="visible" :matched="filter === 'open'" />
      <p v-else class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted">
        {{ search.trim() ? t("guide.requests.no_results") : emptyText }}
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import { GUIDE_REQUEST_TABS, type GuideRequestFilter } from "~/composables/useGuideRequests";
import type { CompanyStat } from "~/types/company";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const queryText = () => (typeof route.query.q === "string" ? route.query.q : "");
const queryTab = (): GuideRequestFilter => {
  const q = route.query.status ?? route.query.tab;
  return GUIDE_REQUEST_TABS.includes(q as GuideRequestFilter) ? (q as GuideRequestFilter) : "open";
};

// Each tab is its own `?status=` request; the tab lives in the URL so a
// notification or the dashboard can link straight to it.
const filter = computed<GuideRequestFilter>({
  get: queryTab,
  set: (v) => router.replace({ query: { ...route.query, status: v === "open" ? undefined : v } }),
});
const search = ref(queryText());
watch(queryText, (q) => (search.value = q));

const { items, stats, countOf, loaded, pending, error, refresh } = useGuideRequests(filter);

const tabs = computed<ChipTab<GuideRequestFilter>[]>(() =>
  GUIDE_REQUEST_TABS.map((f) => {
    const n = countOf(f);
    return { value: f, label: t(`guide.requests.filters.${f}`), badge: n ? n : undefined };
  })
);

const dash = (n: number | null) => (n == null ? "—" : String(n));
const kpis = computed<CompanyStat[]>(() => [
  { key: "matched", label: t("guide.requests.kpi.matched"), value: dash(stats.value.matched), tone: "accent" },
  { key: "sent", label: t("guide.requests.kpi.sent"), value: dash(stats.value.sent) },
  { key: "accepted", label: t("guide.requests.kpi.accepted"), value: dash(stats.value.accepted) },
  {
    key: "win",
    label: t("guide.requests.kpi.win_rate"),
    value: stats.value.winRate == null ? "—" : `${stats.value.winRate}%`,
  },
]);

const emptyText = computed(() => t(`guide.requests.empty.${filter.value}`));

/** The tab's rows, narrowed by city / title / group type / reference. */
const visible = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return items.value;
  return items.value.filter((i) =>
    [i.city, i.title, i.type?.label ?? "", i.client, i.reference].some((v) => v.toLowerCase().includes(q))
  );
});

useSeoMeta({ title: () => t("guide.requests.title") });
</script>
