<template>
  <CompanyDataTable :columns="columns" :rows="tours" row-key="id" divided min-width="640px">
    <template #cell-name="{ row }">
      <span class="font-bold">{{ row.name }}</span>
    </template>

    <template #cell-bookings="{ row }">{{ number(row.bookings) }}</template>

    <template #cell-travelers="{ row }">{{ row.travelers == null ? "—" : number(row.travelers) }}</template>

    <template #cell-revenue="{ row }">{{ sar(row.revenue) }}</template>

    <template #cell-share="{ row }">
      <div class="flex items-center gap-2">
        <CompanyProgressBar :value="row.share" tone="primary" class="max-w-[90px]" />
        <span class="text-xs tabular-nums">{{ row.share }}%</span>
      </div>
    </template>
  </CompanyDataTable>
</template>

<script setup lang="ts">
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import type { ReportTour } from "~/composables/useCompanyReports";

// Top tours for the period: bookings, travelers, revenue and share of revenue.
defineProps<{ tours: ReportTour[] }>();

const { t } = useI18n();
const { sar, number } = useMoney();

const columns = computed<TableColumn[]>(() => [
  { key: "name", label: t("company.reports.cols.tour") },
  { key: "bookings", label: t("company.reports.cols.bookings") },
  { key: "travelers", label: t("company.reports.cols.travelers") },
  { key: "revenue", label: t("company.reports.cols.revenue") },
  { key: "share", label: t("company.reports.cols.share"), class: "w-[160px]" },
]);
</script>
