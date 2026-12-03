<template>
  <section class="bg-bg py-8 md:py-10">
    <div class="mx-auto flex max-w-container flex-col gap-6 px-4 md:px-8">
      <!-- Title + sort + view -->
      <ToursHeader v-model:sort="sort" v-model:view="view" :count="total" />

      <!-- Month quick-filter -->
      <ToursMonthBar v-model="month" />

      <!-- Mobile filter toggle + active filters -->
      <div class="flex flex-wrap items-center gap-3">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-4 py-2 text-sm font-semibold text-fg lg:hidden"
          :aria-expanded="mobileFiltersOpen"
          @click="mobileFiltersOpen = !mobileFiltersOpen"
        >
          <AppIcon :path="mdiTune" :size="18" />
          {{ t("tours.filters_label") }}
        </button>
        <ToursActiveFilters :chips="chips" @remove="removeChip" @clear="clearAll" />
      </div>

      <!-- Two-column layout: sidebar sits on the start edge (right in RTL),
           results on the end edge (left). On mobile the sidebar collapses. -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside
          class="order-first w-full lg:w-[300px] lg:shrink-0"
          :class="mobileFiltersOpen ? 'block' : 'hidden lg:block'"
        >
          <ToursSidebar
            v-model:search="search"
            :groups="filterGroups"
            :selection="selection"
            @update="updateGroup"
            @reset="resetFilters"
          />
        </aside>

        <div class="flex min-w-0 flex-1 flex-col gap-8">
          <ToursGrid :tours="paged" :view="view" />
          <ToursPagination v-model="page" :total-pages="totalPages" />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiTune } from "@mdi/js";
import {
  emptySelection,
  filterTours,
  type ActiveChip,
  type FilterGroupKey,
  type ToursSelection,
} from "~/composables/useToursCatalog";

const { t } = useI18n();
const { tours, filterGroups } = useToursCatalog();

const PAGE_SIZE = 6;

const selection = reactive<ToursSelection>(emptySelection());
const month = ref("all");
const search = ref("");
const sort = ref("newest");
const view = ref<"grid" | "list">("grid");
const page = ref(1);
const mobileFiltersOpen = ref(false);

const filtered = computed(() =>
  filterTours(tours.value, {
    selection,
    month: month.value,
    search: search.value,
    sort: sort.value,
  })
);

const total = computed(() => filtered.value.length);
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)));
const paged = computed(() =>
  filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE)
);

// Any change to the query resets to the first page and keeps it in range.
watch(
  () => [JSON.stringify(selection), month.value, search.value, sort.value],
  () => {
    page.value = 1;
  }
);
watch(totalPages, (max) => {
  if (page.value > max) page.value = max;
});

const chips = computed<ActiveChip[]>(() => {
  const out: ActiveChip[] = [];
  for (const group of filterGroups) {
    for (const value of selection[group.key]) {
      const opt = group.options.find((o) => o.value === value);
      if (opt) out.push({ group: group.key, value, label: t(opt.labelKey) });
    }
  }
  return out;
});

function updateGroup(group: FilterGroupKey, values: string[]) {
  selection[group] = values;
}
function removeChip(group: FilterGroupKey, value: string) {
  selection[group] = selection[group].filter((v) => v !== value);
}
function resetFilters() {
  Object.assign(selection, emptySelection());
  search.value = "";
}
function clearAll() {
  resetFilters();
  month.value = "all";
}
</script>
