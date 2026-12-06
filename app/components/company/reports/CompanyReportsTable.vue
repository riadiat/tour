<template>
  <CompanyDataTable :columns="columns" :rows="tours" row-key="id" divided min-width="720px">
    <template #cell-name="{ row }">
      <span class="font-bold">{{ row.name }}</span>
    </template>

    <template #cell-occupancy="{ row }">
      <div class="flex items-center gap-2">
        <CompanyProgressBar :value="row.occupancy" :tone="occupancyTone(row.occupancy)" class="max-w-[90px]" />
        <span class="text-xs tabular-nums">{{ row.occupancy }}%</span>
      </div>
    </template>

    <template #cell-revenue="{ row }">{{ sar(row.revenue) }}</template>

    <template #cell-rating="{ row }">
      <span class="inline-flex items-center gap-1" :class="row.rating < LOW_RATING && 'text-accent-deep'">
        <AppIcon :path="mdiStar" :size="14" :class="row.rating < LOW_RATING ? 'text-accent' : 'text-fg'" />
        {{ row.rating }}
      </span>
    </template>

    <template #cell-actions>
      <button type="button" class="text-sm font-semibold text-primary-deep hover:underline">
        {{ t("company.reports.details") }}
      </button>
    </template>
  </CompanyDataTable>
</template>

<script setup lang="ts">
import { mdiStar } from "@mdi/js";
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import type { TourReport } from "~/types/company";

// Per-tour performance table with occupancy meters and flagged ratings.
defineProps<{ tours: TourReport[] }>();

/** Ratings under this are highlighted as needing attention. */
const LOW_RATING = 4.5;

const { t } = useI18n();
const { sar } = useMoney();

const occupancyTone = (v: number) => (v >= 85 ? "deep" : v >= 65 ? "primary" : "warning");

const columns = computed<TableColumn[]>(() => [
  { key: "name", label: t("company.reports.cols.tour") },
  { key: "bookings", label: t("company.reports.cols.bookings") },
  { key: "occupancy", label: t("company.reports.cols.occupancy"), class: "w-[160px]" },
  { key: "revenue", label: t("company.reports.cols.revenue") },
  { key: "rating", label: t("company.reports.cols.rating") },
  { key: "cancellations", label: t("company.reports.cols.cancellations") },
  { key: "actions", label: "" },
]);
</script>
