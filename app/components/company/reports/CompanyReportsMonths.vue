<template>
  <!-- Revenue bars per month (oldest on the start edge), bookings under each. -->
  <ol class="flex items-end gap-4 overflow-x-auto px-2 pt-2 sm:gap-7" :aria-label="t('company.reports.by_month')">
    <li v-for="m in months" :key="m.key" class="flex shrink-0 flex-col items-center gap-1.5">
      <span class="text-xs font-semibold text-fg-muted">{{ short(m.revenue) }}</span>
      <span
        class="block w-8 rounded-lg bg-primary sm:w-11"
        :style="{ height: `${height(m.revenue)}px` }"
        :title="`${m.label}: ${sar(m.revenue)} · ${t('company.reports.cols.bookings')} ${number(m.bookings)}`"
      />
      <span class="text-xs text-fg">{{ m.label }}</span>
      <span class="text-xs text-fg-muted">{{ t("company.reports.month_bookings", { n: number(m.bookings) }) }}</span>
    </li>
  </ol>
</template>

<script setup lang="ts">
import type { ReportMonth } from "~/composables/useCompanyReports";

const props = defineProps<{ months: ReportMonth[] }>();
const { t } = useI18n();
const { sar, number } = useMoney();

/** Same scale as the dashboard card: tallest month 172px, empty months keep a sliver. */
const max = computed(() => Math.max(1, ...props.months.map((m) => m.revenue)));
const height = (v: number) => Math.max(4, Math.round((v / max.value) * 172));
const short = (v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : number(v));
</script>
