<template>
  <section class="rounded-card border border-primary/30 bg-primary/5 p-5">
    <h2 class="mb-4 text-base font-bold text-primary-deep">{{ t("company.offer.preview_title") }}</h2>
    <CompanyKeyValueList :rows="rows" />
  </section>
</template>

<script setup lang="ts">
import type { KeyValueRow } from "~/components/company/CompanyKeyValueList.vue";

// Live "what the customer sees" breakdown, recomputed as the price changes.
const props = defineProps<{ pricePerPerson: number; travelers: number }>();

const { t } = useI18n();
const { sar } = useMoney();

const rows = computed<KeyValueRow[]>(() => {
  const p = payoutBreakdown((Number(props.pricePerPerson) || 0) * props.travelers);
  return [
    { label: t("company.offer.per_person"), value: sar(Number(props.pricePerPerson) || 0) },
    { label: t("company.offer.total"), value: sar(p.total) },
    {
      label: t("company.offer.commission", { rate: PLATFORM_COMMISSION_RATE * 100 }),
      value: `− ${sar(p.commission)}`,
    },
    { label: t("company.offer.net"), value: sar(p.net), total: true },
  ];
});
</script>
