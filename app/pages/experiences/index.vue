<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-7 px-4 py-6 md:px-8 md:py-8">
      <AppBreadcrumb :items="[{ label: t('nav.home'), to: '/' }, { label: t('experiences.breadcrumb_all') }]" />

      <!-- Header: title stack (start) + "view all" when filtered (end) -->
      <header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div class="text-start">
          <h1 class="text-3xl font-bold leading-tight md:text-4xl">
            <span class="text-fg">{{ t("experiences.title_lead") }}</span>
            {{ " " }}
            <span class="text-primary-deep">{{ t("experiences.global.title_accent") }}</span>
          </h1>
          <p class="mt-2 max-w-2xl text-base text-fg-muted md:text-lg">{{ t("experiences.global.subtitle") }}</p>
        </div>
        <button
          v-if="isFiltered"
          type="button"
          class="inline-flex shrink-0 items-center gap-2 self-start rounded-control border border-primary-fill px-5 py-2.5 text-sm font-semibold text-primary-deep transition hover:bg-primary-fill hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
          @click="resetFilters"
        >
          {{ t("experiences.view_all") }}
        </button>
      </header>

      <!-- Loading -->
      <template v-if="pending && !data">
        <div class="flex flex-wrap gap-2.5" aria-hidden="true">
          <div v-for="n in 4" :key="n" class="h-10 w-28 animate-pulse rounded-full bg-surface-muted" />
        </div>
        <ul class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
          <li v-for="n in 8" :key="n" class="flex flex-col gap-3 rounded-card bg-surface p-3 shadow-card">
            <div class="aspect-[16/10] animate-pulse rounded-xl bg-surface-muted" />
            <div class="h-4 w-1/2 animate-pulse rounded bg-surface-muted" />
            <div class="h-5 w-4/5 animate-pulse rounded bg-surface-muted" />
            <div class="h-9 w-full animate-pulse rounded bg-surface-muted" />
          </li>
        </ul>
      </template>

      <!-- Error -->
      <div
        v-else-if="error"
        class="flex flex-col items-center gap-4 rounded-card bg-surface px-6 py-14 text-center"
        role="alert"
      >
        <AppIcon :path="mdiAlertCircleOutline" :size="48" class="text-fg-subtle" />
        <p class="text-lg text-fg-muted">{{ t("experiences.global.error") }}</p>
        <button
          type="button"
          class="rounded-control bg-primary-fill px-6 py-2.5 font-bold text-white transition hover:bg-primary-fill-hover"
          @click="() => refresh()"
        >
          {{ t("exhibitions.retry") }}
        </button>
      </div>

      <template v-else-if="data">
        <!-- City chips (with counts) -->
        <div class="flex flex-col gap-3">
          <span class="text-sm font-bold text-fg">{{ t("experiences.global.city") }}</span>
          <ul class="flex flex-wrap gap-2.5">
            <li v-for="c in cityChips" :key="c.key">
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
                :class="
                  c.key === filters.city
                    ? 'border-transparent bg-primary-darkest text-white'
                    : 'border-border bg-surface text-fg-muted hover:border-primary hover:text-primary-deep'
                "
                :aria-pressed="c.key === filters.city"
                @click="set({ city: c.key })"
              >
                {{ c.label }}
                <span
                  class="rounded-full px-1.5 text-xs"
                  :class="c.key === filters.city ? 'bg-white/20' : 'bg-bg'"
                >{{ c.count }}</span>
              </button>
            </li>
          </ul>
        </div>

        <!-- Type tabs (only when there is more than one type) -->
        <ExperienceTypeTabs
          v-if="data.types.length"
          :model-value="filters.type"
          :types="data.types"
          :aria-label="t('experiences.title_lead')"
          @update:model-value="(type: string) => set({ type })"
        />

        <!-- Domain chips -->
        <ul v-if="data.domains.length" class="flex flex-wrap gap-2.5" :aria-label="t('experiences.all_domains')">
          <li v-for="d in data.domains" :key="d.key">
            <button
              type="button"
              class="inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
              :class="
                d.key === filters.domain
                  ? 'border-primary bg-primary/5 text-primary-deep'
                  : 'border-border bg-surface text-fg-muted hover:border-primary hover:text-primary-deep'
              "
              :aria-pressed="d.key === filters.domain"
              @click="set({ domain: d.key })"
            >
              {{ d.label }}
            </button>
          </li>
        </ul>

        <!-- Search -->
        <form class="flex gap-2" role="search" @submit.prevent="set({ q: searchInput.trim() })">
          <label
            class="flex flex-1 items-center gap-2 rounded-control border border-border bg-surface px-4 focus-within:border-primary focus-within:shadow-focus-teal"
          >
            <AppIcon :path="mdiMagnify" :size="20" class="shrink-0 text-fg-subtle" />
            <span class="sr-only">{{ t("experiences.search_placeholder") }}</span>
            <input
              v-model="searchInput"
              type="search"
              :placeholder="t('experiences.global.search_placeholder')"
              class="w-full bg-transparent py-3 text-fg outline-none placeholder:text-fg-subtle"
            />
          </label>
          <button
            type="submit"
            class="shrink-0 rounded-control bg-primary-fill px-5 font-bold text-white transition hover:bg-primary-fill-hover"
          >
            {{ t("experiences.global.search") }}
          </button>
        </form>

        <!-- Count (start) + sort (end) -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-lg font-bold text-fg md:text-xl" aria-live="polite">
            {{ t("experiences.global.count", { count: filtered.length }, filtered.length) }}
          </h2>
          <label class="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-3 py-2 text-sm text-fg-muted focus-within:border-primary focus-within:shadow-focus-teal">
            <AppIcon :path="mdiSortVariant" :size="18" class="shrink-0" />
            <span>{{ t("experiences.sort_label") }}</span>
            <select
              :value="filters.sort"
              class="bg-transparent font-semibold text-fg outline-none"
              @change="set({ sort: ($event.target as HTMLSelectElement).value as SortKey })"
            >
              <option v-for="s in SORTS" :key="s" :value="s">{{ t(`experiences.sort.${s}`) }}</option>
            </select>
          </label>
        </div>

        <!-- Grid -->
        <template v-if="paged.length">
          <ul class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <li v-for="item in paged" :key="item.id">
              <ExperienceCard :item="item" />
            </li>
          </ul>
          <ToursPagination
            :model-value="filters.page"
            :total-pages="totalPages"
            @update:model-value="(page: number) => set({ page })"
          />
        </template>

        <!-- Empty -->
        <div
          v-else
          class="flex flex-col items-center gap-4 rounded-card border border-dashed border-border bg-surface px-6 py-14 text-center"
        >
          <AppIcon :path="mdiCompassOffOutline" :size="48" class="text-fg-subtle" />
          <p class="text-fg-muted">{{ t("experiences.empty") }}</p>
          <button
            v-if="isFiltered"
            type="button"
            class="h-11 rounded-tile border-[1.5px] border-primary px-5 font-bold text-primary-deep transition hover:bg-primary/10"
            @click="resetFilters"
          >
            {{ t("experiences.view_all") }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiAlertCircleOutline, mdiCompassOffOutline, mdiMagnify, mdiSortVariant } from "@mdi/js";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const PAGE_SIZE = 12;
const SORTS = ["soonest", "price_low", "price_high"] as const;
type SortKey = (typeof SORTS)[number];

const { data, pending, error, refresh } = await useAllExperiences();

// --- Filters live in the URL (shareable, back button works) -----------------
const str = (v: unknown) => (typeof v === "string" ? v : Array.isArray(v) && typeof v[0] === "string" ? v[0] : "");

const filters = computed(() => {
  const q = route.query;
  const sort = str(q.sort) as SortKey;
  return {
    city: str(q.city) || "all",
    type: str(q.type) || "all",
    domain: str(q.domain) || "all",
    q: str(q.q).trim(),
    sort: SORTS.includes(sort) ? sort : ("soonest" as SortKey),
    page: Math.max(1, Number(str(q.page)) || 1),
  };
});

type Filters = (typeof filters)["value"];

/** Apply a patch; any change other than the page itself returns to page 1. */
function set(patch: Partial<Filters>) {
  const next = { ...filters.value, ...patch };
  if (!("page" in patch)) next.page = 1;
  router.push({
    query: {
      city: next.city !== "all" ? next.city : undefined,
      type: next.type !== "all" ? next.type : undefined,
      domain: next.domain !== "all" ? next.domain : undefined,
      q: next.q || undefined,
      sort: next.sort !== "soonest" ? next.sort : undefined,
      page: next.page > 1 ? String(next.page) : undefined,
    },
  });
}

const searchInput = ref(filters.value.q);
watch(() => filters.value.q, (q) => (searchInput.value = q));

const isFiltered = computed(
  () => filters.value.city !== "all" || filters.value.type !== "all" || filters.value.domain !== "all" || !!filters.value.q
);

function resetFilters() {
  router.push({ query: {} });
}

// --- Derived list ------------------------------------------------------------
const cityChips = computed(() => [
  { key: "all", label: t("experiences.global.all_cities"), count: data.value?.items.length ?? 0 },
  ...(data.value?.regions ?? []).filter((r) => r.count).map((r) => ({ key: r.id, label: r.name, count: r.count })),
]);

const filtered = computed(() => {
  const f = filters.value;
  const q = f.q.toLowerCase();
  const list = (data.value?.items ?? []).filter(
    (i) =>
      (f.city === "all" || i.regionId === f.city) &&
      (f.type === "all" || i.typeKey === f.type) &&
      (f.domain === "all" || i.domainKey === f.domain) &&
      (!q || i.title.toLowerCase().includes(q) || i.host?.name.toLowerCase().includes(q) || i.city.toLowerCase().includes(q))
  );

  const time = (i: (typeof list)[number]) => (i.startsAt ? Date.parse(i.startsAt) : NaN);
  const now = Date.now();
  return [...list].sort((a, b) => {
    if (f.sort === "price_low") return (a.price ?? Infinity) - (b.price ?? Infinity);
    if (f.sort === "price_high") return (b.price ?? -Infinity) - (a.price ?? -Infinity);
    // Soonest: upcoming first (nearest first), then past (most recent first),
    // then undated.
    const ta = time(a);
    const tb = time(b);
    const rank = (x: number) => (Number.isNaN(x) ? 2 : x >= now ? 0 : 1);
    if (rank(ta) !== rank(tb)) return rank(ta) - rank(tb);
    return rank(ta) === 0 ? ta - tb : tb - ta;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)));
const paged = computed(() => {
  const page = Math.min(filters.value.page, totalPages.value);
  return filtered.value.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
});

usePageSeo({
  title: () => t("experiences.global.seo_title"),
  breadcrumbs: () => [{ name: t("experiences.breadcrumb_all") }],
  description: () => t("experiences.global.subtitle"),
});
</script>
