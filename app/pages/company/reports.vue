<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.reports.title')" :subtitle="rangeText">
      <template v-if="tours.length" #actions>
        <CompanyButton :icon="mdiMicrosoftExcel" @click="exportCsv">{{ t("company.common.export_excel") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <!-- Date range: empty fields mean the API's default (last 6 months). -->
    <div class="flex flex-wrap items-end gap-3">
      <label class="flex flex-col gap-1.5">
        <span class="text-sm font-semibold text-fg">{{ t("company.reports.from") }}</span>
        <input v-model="from" type="date" :max="to || undefined" :class="inputClass" />
      </label>
      <label class="flex flex-col gap-1.5">
        <span class="text-sm font-semibold text-fg">{{ t("company.reports.to") }}</span>
        <input v-model="to" type="date" :min="from || undefined" :class="inputClass" />
      </label>
      <CompanyButton v-if="from || to" variant="outline" @click="from = to = ''">{{ t("company.reports.reset") }}</CompanyButton>
    </div>

    <CompanyLoadState :pending="pending && !tours.length && !months.length" :error="error" :rows="2" row-class="h-24" @retry="refresh">
      <div class="flex flex-col gap-6">
        <CompanyStatGrid :stats="stats" />

        <CompanySectionCard v-if="empty">
          <p class="py-6 text-center text-sm text-fg-muted">{{ t("company.reports.empty") }}</p>
        </CompanySectionCard>

        <template v-else>
          <CompanySectionCard v-if="months.length" :title="t('company.reports.by_month')">
            <CompanyReportsMonths :months="months" />
          </CompanySectionCard>

          <CompanySectionCard v-if="tours.length" :title="t('company.reports.top_tours')">
            <CompanyReportsTable :tours="tours" />
          </CompanySectionCard>
        </template>
      </div>
    </CompanyLoadState>
  </div>
</template>

<script setup lang="ts">
import { mdiMicrosoftExcel } from "@mdi/js";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
const { from, to, range, rangeText, stats, months, tours, empty, pending, error, refresh } = useCompanyReports();

const inputClass =
  "h-11 rounded-tile border border-border bg-surface px-3.5 text-sm text-fg outline-none transition focus:border-primary focus:shadow-focus-teal";

function exportCsv() {
  downloadCsv(
    `reports-${range.value.from}-${range.value.to}.csv`,
    ["tour", "bookings", "travelers", "revenue", "share"].map((k) => t(`company.reports.cols.${k}`)),
    tours.value.map((r) => [r.name, r.bookings, r.travelers ?? "", r.revenue, `${r.share}%`])
  );
}

useSeoMeta({ title: () => t("company.reports.title") });
</script>
