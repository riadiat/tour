<template>
  <section class="bg-bg py-8 md:py-10">
    <div class="mx-auto flex max-w-container flex-col gap-6 px-4 md:px-8">
      <!-- Breadcrumb: tours › tour dates, leading on the start edge. -->
      <nav class="flex items-center gap-2 text-sm" :aria-label="t('common.breadcrumb')">
        <NuxtLink :to="localePath('/')" class="text-fg transition hover:text-primary-deep">
          {{ t("nav.tours") }}
        </NuxtLink>
        <AppIcon :path="mdiChevronLeft" :size="16" class="text-fg-subtle ltr:rotate-180" />
        <span class="text-fg-muted" aria-current="page">{{ t("tours.title") }}</span>
      </nav>

      <!-- Two-column layout: the sidebar runs the full height on the start
           edge (right in RTL); everything else stacks in the results column.
           On mobile the sidebar collapses behind the "filters" toggle. -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
        <aside
          class="hero-in hero-in-1 order-2 w-full lg:order-first lg:w-[288px] lg:shrink-0"
          :class="mobileFiltersOpen ? 'block' : 'hidden lg:block'"
        >
          <ToursSidebar
            v-model:search="search"
            :groups="filterGroups"
            :selection="selection"
            :loading="initialLoading"
            :searching="searching"
            @update="updateGroup"
            @reset="resetFilters"
          />
        </aside>

        <div class="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:gap-6">
          <!-- Title + sort + view -->
          <div class="order-1 flex flex-col gap-6">
            <ToursHeader
              v-model:sort="sort"
              v-model:view="view"
              :count="total"
              :loading="initialLoading"
            />

            <ToursMonthTabs
              v-model="month"
              class="hero-in hero-in-1"
              :options="monthOptions"
              :count="total"
              :loading="pending"
            />

            <!-- Mobile filter toggle + active filters -->
            <div class="hero-in hero-in-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-4 py-2 text-sm font-semibold text-fg lg:hidden"
                :aria-expanded="mobileFiltersOpen"
                @click="mobileFiltersOpen = !mobileFiltersOpen"
              >
                <AppIcon :path="mdiTune" :size="18" />
                {{ t("tours.filters_label") }}
                <span
                  v-if="chips.length"
                  class="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-fill px-1.5 text-xs font-bold text-white"
                >
                  {{ chips.length }}
                </span>
              </button>
              <ToursActiveFilters :chips="chips" @remove="removeChip" @clear="clearAll" />
            </div>
          </div>

        <div ref="resultsEl" class="order-3 flex min-w-0 flex-1 scroll-mt-24 flex-col gap-8">
          <ToursGrid
            :tours="tours"
            :view="view"
            :loading="pending"
            :error="!!error"
            :filtered="hasActiveFilters"
            @retry="refresh()"
            @clear="resetFilters"
          />
          <ToursPagination
            v-if="tours.length"
            data-reveal="self"
            v-model="page"
            :total-pages="totalPages"
            :disabled="pending"
          />
          <ToursSuggestTrip data-reveal="self" />
        </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiTune } from "@mdi/js";
import {
  emptyExtras,
  emptySelection,
  type ChipKey,
  type FilterGroupKey,
} from "~/composables/useToursCatalog";

const { t } = useI18n();
const localePath = useLocalePath();

// All listing state (query + results) lives in the composable, which fires one
// server-side GET tours/schedule keyed by the query. The page just binds to it;
// filtering/sorting/pagination happen on the backend, including the sidebar
// counts in `filterGroups`.
const {
  selection,
  extras,
  search,
  sort,
  page,
  month,
  monthOptions,
  tours,
  total,
  totalPages,
  filterGroups,
  chips,
  pending,
  searching,
  error,
  refresh,
} = useToursCatalog();

const view = ref<"grid" | "list">("grid");
const mobileFiltersOpen = ref(false);

// Skeletons only on the very first load (nothing fetched yet). Later queries
// keep the previous results on screen, dimmed, until the new page arrives.
const initialLoading = computed(() => pending.value && !tours.value.length && !error.value);
const hasActiveFilters = computed(() => chips.value.length > 0 || search.value.trim() !== "");

// Paging from the bottom of the grid should land the user at the top of the
// new results, not leave them staring at the pagination bar.
const resultsEl = ref<HTMLElement | null>(null);
watch(page, () => {
  if (!import.meta.client || !resultsEl.value) return;
  if (resultsEl.value.getBoundingClientRect().top >= 0) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  resultsEl.value.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
});

function updateGroup(group: FilterGroupKey, values: string[]) {
  selection[group] = values;
  // A budget range replaces the hero's "up to" price rather than stacking on it.
  if (group === "budget" && values.length && extras.price) {
    extras.price = "";
    syncHeroQuery();
  }
}
function removeChip(group: ChipKey, value: string) {
  if (group === "city") {
    extras.city = "";
    extras.region = "";
  } else if (group === "price" || group === "date") {
    extras[group] = "";
  } else {
    selection[group] = selection[group].filter((v) => v !== value);
  }
  syncHeroQuery();
}
function resetFilters() {
  // "Reset" re-requests with no facets, no hero filters and no search.
  Object.assign(selection, emptySelection());
  Object.assign(extras, emptyExtras());
  search.value = "";
  month.value = "";
  syncHeroQuery();
}

// Keep the URL's hero hand-off in step with the chips, so a reload doesn't
// bring back a filter the user removed.
const route = useRoute();
const router = useRouter();
function syncHeroQuery() {
  if (!Object.keys(route.query).length) return;
  const query: Record<string, string> = {};
  if (extras.city) query.city = extras.city;
  if (extras.region) query.region = extras.region;
  if (extras.price) query.price_max = extras.price;
  if (extras.date) query.date = extras.date;
  if (selection.category.length === 1) query.category = selection.category[0]!;
  router.replace({ query });
}
function clearAll() {
  resetFilters();
}
</script>
