<template>
  <div class="flex flex-col gap-6">
    <!-- "تصدير Excel" is hidden until an export endpoint exists. -->
    <CompanyPageHeader :title="t('company.nav.bookings')" :subtitle="t('company.bookings.subtitle')" />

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
            <span class="flex items-center gap-3 whitespace-nowrap">
              <NuxtLink :to="to(`/bookings/${row.code}`)" class="font-semibold text-primary-deep hover:underline">
                {{ t("company.bookings.manage") }}
              </NuxtLink>
              <button type="button" class="font-semibold text-fg-muted transition hover:text-primary-deep" @click="messageCode = row.code">
                {{ t("company.booking.message.action") }}
              </button>
            </span>
          </template>
          <template #footer>
            <CompanyPagerBar :pager="pager" />
          </template>
        </CompanyDataTable>
      </CompanyLoadState>
    </template>

    <CompanyBookingMessageDialog :code="messageCode" @close="messageCode = null" />
  </div>
</template>

<script setup lang="ts">
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import type { BookingFilter } from "~/composables/useCompanyBookings";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
const { to } = useCompanyDashboard();
const { sar } = useMoney();
const { rows, visible, pager, stats, filter, search, pending, error, unavailable, refresh } = useCompanyBookings();

const FILTERS: BookingFilter[] = ["all", "upcoming", "awaiting_payment", "ongoing", "completed", "cancelled"];
const tabs = computed<ChipTab<BookingFilter>[]>(() =>
  FILTERS.map((f) => ({ value: f, label: t(`company.bookings.filters.${f}`) }))
);

/** Booking whose customer is being messaged. */
const messageCode = ref<string | null>(null);

const COLS = ["code", "customer", "tour", "dates", "travelers", "amount", "payment", "status", "manage"] as const;
const columns = computed<TableColumn[]>(() => COLS.map((key) => ({ key, label: key === "manage" ? "" : t(`company.bookings.cols.${key}`) })));

useSeoMeta({ title: () => t("company.nav.bookings") });
</script>
