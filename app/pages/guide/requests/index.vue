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

      <GuideRequestsTable v-if="visible.length" :rows="visible" :matched="filter === 'open'" />
      <p v-else class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted">
        {{ search.trim() ? t("guide.requests.no_results") : emptyText }}
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { GuideRequestFilter } from "~/composables/useGuideRequests";
import type { CompanyStat } from "~/types/company";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const { items, stats, countOf, offersAvailable, loaded, pending, error, refresh } = useGuideRequests();

const route = useRoute();
const queryText = () => (typeof route.query.q === "string" ? route.query.q : "");

type Tab = GuideRequestFilter | "all";

// The header search lands here as `?q=`: it searches every status, not just
// the "matched" tab.
const filter = ref<Tab>(queryText() ? "all" : "open");
const search = ref(queryText());
watch(queryText, (q) => {
  search.value = q;
  if (q) filter.value = "all";
});

const FILTERS: Tab[] = ["open", "offered", "accepted", "closed", "all"];
const tabs = computed<ChipTab<Tab>[]>(() =>
  FILTERS.map((f) => ({
    value: f,
    label: t(`guide.requests.filters.${f}`),
    badge: f === "open" ? countOf("open") + countOf("offered") : undefined,
  }))
);

const kpis = computed<CompanyStat[]>(() => [
  { key: "matched", label: t("guide.requests.kpi.matched"), value: String(stats.value.matched), tone: "accent" },
  { key: "sent", label: t("guide.requests.kpi.sent"), value: stats.value.sent == null ? "—" : String(stats.value.sent) },
  { key: "accepted", label: t("guide.requests.kpi.accepted"), value: stats.value.accepted == null ? "—" : String(stats.value.accepted) },
  {
    key: "win",
    label: t("guide.requests.kpi.win_rate"),
    value: stats.value.winRate == null ? "—" : `${stats.value.winRate}%`,
  },
]);

// "Matched for me" keeps the live requests, including ones the guide already
// offered on (the design lists them with a sent-offer pill); the other tabs
// are one status each; "All" (where the header search lands) has every status.
const inTab = (status: GuideRequestFilter) => {
  if (filter.value === "all") return true;
  return filter.value === "open" ? status === "open" || status === "offered" : status === filter.value;
};

/**
 * Sent / accepted / ended offers need `GET tours/guide/offers` (not live yet):
 * until then those tabs say so, rather than "you haven't sent any offer".
 */
const emptyText = computed(() =>
  !offersAvailable.value && filter.value !== "open" ? t("guide.requests.empty.offers_soon") : t(`guide.requests.empty.${filter.value}`)
);

/** Filter by tab, then by city / title / group type. */
const visible = computed(() => {
  const q = search.value.trim().toLowerCase();
  return items.value.filter(
    (i) =>
      inTab(i.status) &&
      (!q || [i.city, i.title, i.type?.label ?? "", i.client].some((v) => v.toLowerCase().includes(q)))
  );
});

useSeoMeta({ title: () => t("guide.requests.title") });
</script>
