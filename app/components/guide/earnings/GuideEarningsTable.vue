<template>
  <CompanyDataTable :columns="columns" :rows="rows" row-key="id" min-width="900px" divided :striped="false">
    <template #cell-date="{ row }">
      <span class="whitespace-nowrap">{{ row.date || "—" }}</span>
    </template>

    <template #cell-type="{ row }">
      <CompanyStatusBadge :label="t(`guide.earnings.type.${row.type}`)" :tone="earningTypeTone(row.type)" />
    </template>

    <template #cell-gross="{ row }">
      <span class="whitespace-nowrap">{{ row.gross == null ? "—" : sar(row.gross) }}</span>
    </template>

    <template #cell-fee="{ row }">
      <span class="whitespace-nowrap text-fg-muted">{{ row.fee ? `−${number(Math.abs(row.fee))}` : "—" }}</span>
    </template>

    <template #cell-net="{ row }">
      <span class="whitespace-nowrap font-bold" :class="row.net != null && row.net < 0 ? 'text-danger' : 'text-fg'">
        {{ row.net == null ? "—" : row.net < 0 ? `−${sar(Math.abs(row.net))}` : sar(row.net) }}
      </span>
    </template>

    <template #cell-status="{ row }">
      <CompanyStatusBadge :label="row.statusLabel || t(`guide.earnings.status.${row.status}`)" :tone="earningStatusTone(row.status)" />
    </template>
  </CompanyDataTable>
</template>

<script setup lang="ts">
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import { earningStatusTone, earningTypeTone, type EarningRow } from "~/composables/useGuideEarnings";

defineProps<{ rows: EarningRow[] }>();

const { t } = useI18n();
const { sar, number } = useMoney();

const columns = computed<TableColumn[]>(() => [
  { key: "date", label: t("guide.earnings.col.date"), class: "w-[150px]" },
  { key: "description", label: t("guide.earnings.col.description") },
  { key: "type", label: t("guide.earnings.col.type"), class: "w-[130px]" },
  { key: "gross", label: t("guide.earnings.col.gross"), class: "w-[110px]" },
  { key: "fee", label: t("guide.earnings.col.fee"), class: "w-[90px]" },
  { key: "net", label: t("guide.earnings.col.net"), class: "w-[120px]" },
  { key: "status", label: t("guide.earnings.col.status"), class: "w-[120px]" },
]);
</script>
