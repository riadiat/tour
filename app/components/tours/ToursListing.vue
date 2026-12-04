<template>
  <section class="bg-bg py-8 md:py-10">
    <div class="mx-auto flex max-w-container flex-col gap-6 px-4 md:px-8">
      <!-- Title + sort + view -->
      <ToursHeader v-model:sort="sort" v-model:view="view" :count="total" />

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
          <ToursGrid :tours="tours" :view="view" :loading="pending" />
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
  type FilterGroupKey,
} from "~/composables/useToursCatalog";

const { t } = useI18n();

// All listing state (query + results) lives in the composable, which fires one
// server-side GET tours/schedule keyed by the query. The page just binds to it;
// filtering/sorting/pagination happen on the backend, including the sidebar
// counts in `filterGroups`.
const {
  selection,
  search,
  sort,
  page,
  tours,
  total,
  totalPages,
  filterGroups,
  chips,
  pending,
} = useToursCatalog();

const view = ref<"grid" | "list">("grid");
const mobileFiltersOpen = ref(false);

function updateGroup(group: FilterGroupKey, values: string[]) {
  selection[group] = values;
}
function removeChip(group: FilterGroupKey, value: string) {
  selection[group] = selection[group].filter((v) => v !== value);
}
function resetFilters() {
  // "Reset" re-requests without country_ids & attendance (+ clears search).
  Object.assign(selection, emptySelection());
  search.value = "";
}
function clearAll() {
  resetFilters();
}
</script>
