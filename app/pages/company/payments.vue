<template>
  <div class="flex flex-col gap-6">
    <!-- Payout request and bank-account actions have no endpoint yet
         (BACKEND_REQUESTS.md #20), so they aren't offered. -->
    <CompanyPageHeader :title="t('company.payments.title')" />

    <!-- GET company/payments isn't wired yet (see useCompanyPayments). -->
    <CompanyComingSoon v-if="!available" section />

    <template v-else>
    <CompanyStatGrid :stats="stats" />

    <section class="flex flex-col gap-4">
      <h2 class="text-lg font-bold text-fg">{{ t("company.payments.transactions") }}</h2>

      <CompanyDataTable :columns="columns" :rows="transactions" row-key="id">
        <template #cell-booking="{ row }">
          <NuxtLink :to="bookingTo(row.booking)" class="hover:text-primary-deep hover:underline">{{ row.booking }}</NuxtLink>
        </template>
        <template #cell-amount="{ row }">
          {{ sar(row.amount) }}<span v-if="row.isDeposit" class="text-fg-muted"> ({{ t("company.payments.deposit") }})</span>
        </template>
        <template #cell-commission="{ value }">{{ value == null ? "—" : sar(value) }}</template>
        <template #cell-net="{ value }">{{ value == null ? "—" : sar(value) }}</template>
        <template #cell-status="{ row }">
          <CompanyStatusBadge :tone="STATUS_TONES[row.status]" :label="t(`company.payments.status.${row.status}`)" />
        </template>
      </CompanyDataTable>
    </section>

    <CompanyNotice tone="info">{{ t("company.payments.note") }}</CompanyNotice>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import type { BadgeTone, PaymentStatus } from "~/types/company";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const STATUS_TONES: Record<PaymentStatus, BadgeTone> = {
  held: "info",
  available: "success",
  refunded: "danger",
  transferred: "neutral",
};

const { t } = useI18n();
const { to } = useCompanyDashboard();
const { sar } = useMoney();
const { available, stats, transactions } = useCompanyPayments();

/** "#BK-0418 · العلا" → /company/bookings/418 */
const bookingTo = (label: string) => to(`/bookings/${label.match(/BK-0*(\d+)/)?.[1] ?? ""}`);

const columns = computed<TableColumn[]>(() => [
  { key: "date", label: t("company.payments.cols.date") },
  { key: "booking", label: t("company.payments.cols.booking") },
  { key: "customer", label: t("company.payments.cols.customer") },
  { key: "amount", label: t("company.payments.cols.amount") },
  { key: "commission", label: t("company.payments.cols.commission") },
  { key: "net", label: t("company.payments.cols.net") },
  { key: "status", label: t("company.payments.cols.status") },
]);

useSeoMeta({ title: () => t("company.payments.title") });
</script>
