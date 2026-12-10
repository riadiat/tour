<template>
  <div class="flex flex-col gap-6">
    <!-- Payout request and bank-account actions have no endpoint yet
         (BACKEND_REQUESTS.md #20), so they aren't offered. -->
    <CompanyPageHeader :title="t('company.payments.title')" />

    <!-- 404 / 405: the endpoint isn't live in this environment. -->
    <CompanyComingSoon v-if="unavailable" section />

    <template v-else>
      <CompanyStatGrid :stats="stats" />

      <section class="flex flex-col gap-4">
        <h2 class="text-lg font-bold text-fg">{{ t("company.payments.transactions") }}</h2>

        <CompanyLoadState
          :pending="pending && !transactions.length"
          :error="error"
          :empty="!transactions.length"
          :empty-text="t('company.payments.empty')"
          @retry="refresh()"
        >
          <CompanyDataTable :columns="columns" :rows="visible" row-key="id">
            <template #cell-date="{ value }">{{ value || "—" }}</template>
            <template #cell-booking="{ row }">
              <NuxtLink v-if="row.booking" :to="to(`/bookings/${row.booking}`)" class="hover:text-primary-deep hover:underline" dir="ltr">
                #{{ row.booking }}
              </NuxtLink>
              <span v-else>—</span>
            </template>
            <template #cell-customer="{ value }">{{ value || "—" }}</template>
            <template #cell-amount="{ row }">
              {{ sar(row.amount) }}<span v-if="row.isDeposit" class="text-fg-muted"> ({{ t("company.payments.deposit") }})</span>
            </template>
            <template #cell-commission="{ value }">{{ value == null ? "—" : sar(value) }}</template>
            <template #cell-net="{ value }">{{ value == null ? "—" : sar(value) }}</template>
            <template #cell-status="{ row }">
              <CompanyStatusBadge :tone="STATUS_TONES[row.status]" :label="t(`company.payments.status.${row.status}`)" />
            </template>
            <template #footer>
              <CompanyPagerBar :pager="pager" />
            </template>
          </CompanyDataTable>
        </CompanyLoadState>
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
const { stats, transactions, visible, pager, pending, error, unavailable, refresh } = useCompanyPayments();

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
