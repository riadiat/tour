<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.nav.bookings')" :subtitle="t('company.bookings.subtitle')">
      <template v-if="!unavailable" #actions>
        <CompanyButton variant="outline" :icon="mdiMicrosoftExcel" :disabled="!filtered.length" @click="exportCsv">
          {{ t("company.common.export_excel") }}
        </CompanyButton>
      </template>
    </CompanyPageHeader>

    <CompanyComingSoon v-if="unavailable" section />

    <template v-else>
      <CompanyStatGrid :stats="stats" />

      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <CompanyChipTabs v-model="filter" :options="tabs" shape="rounded" />
        <CompanySearchField v-model="search" :placeholder="t('company.bookings.search')" />
      </div>

      <CompanyLoadState
        :pending="pending && !rows.length"
        :error="error"
        :empty="!visible.length"
        :empty-text="t('company.bookings.empty')"
        @retry="refresh()"
      >
        <CompanyDataTable :columns="columns" :rows="visible" row-key="code" :striped="false" divided min-width="940px">
          <template #cell-code="{ value }"><span class="font-semibold" dir="ltr">#{{ value }}</span></template>
          <template #cell-customer="{ value }">{{ value || "—" }}</template>
          <template #cell-tour="{ value }">{{ value || "—" }}</template>
          <template #cell-dates="{ value }">{{ value || "—" }}</template>
          <template #cell-amount="{ value }">{{ value == null ? "—" : sar(value) }}</template>
          <template #cell-payment="{ row }">
            <CompanyStatusBadge v-if="row.payment" :label="row.payment.label" :tone="row.payment.tone" />
            <span v-else>—</span>
          </template>
          <template #cell-status="{ row }">
            <CompanyStatusBadge :label="row.status.label" :tone="row.status.tone" />
          </template>
          <template #cell-manage="{ row }">
            <NuxtLink :to="to(`/bookings/${row.code}`)" class="font-semibold text-primary hover:text-primary-deep">
              {{ t("company.bookings.manage") }}
            </NuxtLink>
          </template>
          <template #footer>
            <CompanyPagerBar :pager="pager" />
          </template>
        </CompanyDataTable>
      </CompanyLoadState>
    </template>
  </div>
</template>

<script setup lang="ts">
import { mdiMicrosoftExcel } from "@mdi/js";
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import type { BookingFilter } from "~/composables/useCompanyBookings";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
const { to } = useCompanyDashboard();
const { sar } = useMoney();
const { rows, filtered, visible, pager, stats, filter, search, pending, error, unavailable, refresh } = useCompanyBookings();

const FILTERS: BookingFilter[] = ["all", "upcoming", "awaiting_payment", "ongoing", "completed", "cancelled"];
const tabs = computed<ChipTab<BookingFilter>[]>(() =>
  FILTERS.map((f) => ({ value: f, label: t(`company.bookings.filters.${f}`) }))
);

const COLS = ["code", "customer", "tour", "dates", "travelers", "amount", "payment", "status", "manage"] as const;
const columns = computed<TableColumn[]>(() => COLS.map((key) => ({ key, label: key === "manage" ? "" : t(`company.bookings.cols.${key}`) })));

function exportCsv() {
  downloadCsv(
    "bookings.csv",
    COLS.slice(0, -1).map((k) => t(`company.bookings.cols.${k}`)),
    filtered.value.map((r) => [r.code, r.customer, r.tour, r.dates, r.travelers ?? "", r.amount ?? "", r.payment?.label ?? "", r.status.label])
  );
}

useSeoMeta({ title: () => t("company.nav.bookings") });
</script>
