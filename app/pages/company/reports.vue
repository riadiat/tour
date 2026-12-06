<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.reports.title')">
      <template #actions>
        <CompanyButton :icon="mdiMicrosoftExcel" @click="exportCsv">{{ t("company.common.export_excel") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <CompanyChipTabs v-model="period" :options="periods" />

    <CompanyStatGrid :stats="stats" />

    <CompanyReportsTable :tours="tours" />

    <div class="grid gap-4 md:grid-cols-2">
      <CompanyInsightCard v-for="insight in insights" :key="insight.key" v-bind="insight" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiMicrosoftExcel } from "@mdi/js";
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { ReportPeriod } from "~/types/company";

definePageMeta({ layout: "company" });

const { t } = useI18n();
const { period, stats, tours, insights } = useCompanyReports();

const PERIODS: ReportPeriod[] = ["30d", "quarter", "year"];
const periods = computed<ChipTab<ReportPeriod>[]>(() =>
  PERIODS.map((p) => ({ value: p, label: t(`company.reports.periods.${p}`) }))
);

function exportCsv() {
  downloadCsv(
    `reports-${period.value}.csv`,
    ["tour", "bookings", "occupancy", "revenue", "rating", "cancellations"].map((k) => t(`company.reports.cols.${k}`)),
    tours.value.map((r) => [r.name, r.bookings, `${r.occupancy}%`, r.revenue, r.rating, r.cancellations])
  );
}

useSeoMeta({ title: () => t("company.reports.title") });
</script>
