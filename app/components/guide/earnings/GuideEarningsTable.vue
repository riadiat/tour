<template>
  <CompanyDataTable :columns="columns" :rows="rows" row-key="id" min-width="640px" divided :striped="false">
    <template #cell-date="{ row }">
      <span class="whitespace-nowrap">{{ row.date || "—" }}</span>
    </template>

    <template #cell-type="{ row }">
      <CompanyStatusBadge :label="t(`guide.earnings.type.${row.type}`)" :tone="earningTypeTone(row.type)" />
    </template>

    <template #cell-amount="{ row }">
      <span class="whitespace-nowrap font-bold text-fg">{{ row.amount == null ? "—" : sar(row.amount) }}</span>
    </template>
  </CompanyDataTable>
</template>

<script setup lang="ts">
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import { earningTypeTone, type EarningRow } from "~/composables/useGuideEarnings";

defineProps<{ rows: EarningRow[] }>();

const { t } = useI18n();
const { sar } = useMoney();

// Amounts are gross (before the platform's share): no fee / net columns.
const columns = computed<TableColumn[]>(() => [
  { key: "date", label: t("guide.earnings.col.date"), class: "w-[150px]" },
  { key: "description", label: t("guide.earnings.col.description") },
  { key: "type", label: t("guide.earnings.col.type"), class: "w-[140px]" },
  { key: "amount", label: t("guide.earnings.col.gross"), class: "w-[130px]" },
]);
</script>
