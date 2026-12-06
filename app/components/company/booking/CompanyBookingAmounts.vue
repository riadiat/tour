<template>
  <CompanySectionCard :title="t('company.booking.amounts_title')">
    <CompanyKeyValueList :rows="rows" />
    <CompanyNotice tone="success" class="mt-4">{{ t("company.booking.amounts_note") }}</CompanyNotice>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { KeyValueRow } from "~/components/company/CompanyKeyValueList.vue";
import type { PayoutBreakdown } from "~/utils/payout";

// Money summary of a booking: paid, due and the company's net.
const props = defineProps<{ payout: PayoutBreakdown; depositRate: number }>();

const { t } = useI18n();
const { sar } = useMoney();

const rows = computed<KeyValueRow[]>(() => [
  { label: t("company.booking.amounts.total"), value: sar(props.payout.total) },
  { label: t("company.booking.amounts.deposit", { rate: props.depositRate * 100 }), value: sar(props.payout.deposit) },
  { label: t("company.booking.amounts.remaining"), value: sar(props.payout.remaining) },
  { label: t("company.booking.amounts.commission", { rate: PLATFORM_COMMISSION_RATE * 100 }), value: `− ${sar(props.payout.commission)}` },
  { label: t("company.booking.amounts.net"), value: sar(props.payout.net), total: true },
]);
</script>
