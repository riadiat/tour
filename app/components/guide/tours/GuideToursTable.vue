<template>
  <CompanyDataTable :columns="columns" :rows="pageRows" row-key="id" min-width="1000px" divided :striped="false">
    <template #cell-title="{ row }">
      <p class="font-bold text-fg">{{ row.title || t("guide.tours.untitled") }}</p>
      <p v-if="row.meta" class="text-xs text-fg-muted">{{ row.meta }}</p>
    </template>

    <template #cell-kind="{ row }">
      <span class="text-fg-muted">{{ row.kind === "own" ? t("guide.tours.kind_own") : row.company || t("guide.tours.kind_company") }}</span>
    </template>

    <template #cell-next="{ row }">
      <span class="whitespace-nowrap text-fg-muted">{{ row.next || "—" }}</span>
    </template>

    <template #cell-price="{ row }">
      <span class="whitespace-nowrap font-semibold text-fg">{{ row.price || "—" }}</span>
    </template>

    <template #cell-bookings="{ row }">
      <span class="text-fg-muted">{{ row.bookings ?? "—" }}</span>
    </template>

    <template #cell-rating="{ row }">
      <span v-if="row.rating" class="whitespace-nowrap font-semibold text-warning-deep">★ {{ row.rating.toFixed(1) }}</span>
      <span v-else class="font-semibold text-fg-muted">—</span>
    </template>

    <template #cell-status="{ row }">
      <CompanyStatusBadge :label="t(`guide.tours.status.${row.status}`)" :tone="guideTourStatusTone(row.status)" />
    </template>

    <template #cell-action="{ row }">
      <!-- Company tours open their assignment; editing the guide's own tours
           has no endpoint yet, so those actions stay disabled. -->
      <CompanyButton
        v-if="row.kind === 'company'"
        :to="row.assignmentId ? localePath({ path: '/guide/assignments', query: { id: row.assignmentId } }) : localePath('/guide/assignments')"
        variant="outline"
        class="whitespace-nowrap !font-semibold"
      >
        {{ t("guide.tours.action.details") }}
      </CompanyButton>
      <CompanyButton v-else variant="outline" class="whitespace-nowrap !font-semibold" disabled :title="t('guide.modes.soon')">
        {{ t(`guide.tours.action.${ownAction(row)}`) }}
      </CompanyButton>
    </template>

    <template #footer>
      <!-- Count leads on the start; prev/next trail on the end. -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-meta text-fg-muted">{{ plural(t, "guide.tours.showing", rows.length, { shown: pageRows.length, total: rows.length }) }}</p>
        <div v-if="pages > 1" class="flex items-center gap-2">
          <CompanyButton variant="outline" class="!font-semibold" :disabled="page === 1" @click="page--">
            {{ t("guide.tours.prev") }}
          </CompanyButton>
          <CompanyButton variant="outline" class="!font-semibold" :disabled="page === pages" @click="page++">
            {{ t("guide.tours.next") }}
          </CompanyButton>
        </div>
      </div>
    </template>
  </CompanyDataTable>
</template>

<script setup lang="ts">
// "My tours" table (`/guide/tours`). Columns follow the design's
// right-to-left order; the action column takes the remaining width on the end.
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import { guideTourStatusTone, type GuideTourItem } from "~/composables/useGuideTours";

const props = defineProps<{ rows: GuideTourItem[] }>();

const { t } = useI18n();
const localePath = useLocalePath();

const PAGE_SIZE = 5;
const page = ref(1);
const pages = computed(() => Math.max(1, Math.ceil(props.rows.length / PAGE_SIZE)));
const pageRows = computed(() => props.rows.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE));

// A new filter/search result starts from the first page.
watch(() => props.rows, () => (page.value = 1));

/** Action on the guide's own tour, by state. */
function ownAction(row: GuideTourItem) {
  if (row.status === "draft") return "complete";
  if (row.status === "paused") return "activate";
  return "edit";
}

const columns = computed<TableColumn[]>(() => [
  { key: "title", label: t("guide.tours.col.tour"), class: "w-[230px]" },
  { key: "kind", label: t("guide.tours.col.kind"), class: "w-[150px]" },
  { key: "next", label: t("guide.tours.col.next"), class: "w-[140px]" },
  { key: "price", label: t("guide.tours.col.price"), class: "w-[85px]" },
  { key: "bookings", label: t("guide.tours.col.bookings"), class: "w-[75px]" },
  { key: "rating", label: t("guide.tours.col.rating"), class: "w-[75px]" },
  { key: "status", label: t("guide.tours.col.status"), class: "w-[110px]" },
  { key: "action", label: "" },
]);
</script>
