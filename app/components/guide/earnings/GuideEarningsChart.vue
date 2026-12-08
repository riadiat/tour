<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <!-- Title leads on the start; the year picker trails on the end. -->
    <header class="flex items-center justify-between gap-3">
      <h2 class="text-lg font-bold text-fg">{{ t("guide.earnings.monthly_title") }}</h2>
      <label class="relative">
        <span class="sr-only">{{ t("guide.earnings.year") }}</span>
        <select
          :value="year"
          class="h-8 cursor-pointer appearance-none rounded-lg border border-border bg-surface pe-7 ps-2.5 text-[13px] font-semibold text-fg outline-none transition focus:border-primary"
          @change="emit('update:year', Number(($event.target as HTMLSelectElement).value))"
        >
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
        <AppIcon :path="mdiChevronDown" :size="14" class="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 text-fg-muted" />
      </label>
    </header>

    <!-- Months run in reading order: January sits on the start edge. -->
    <ol class="flex h-60 items-end justify-between gap-1" :aria-label="t('guide.earnings.monthly_title')">
      <li
        v-for="m in months"
        :key="m.month"
        class="flex min-w-0 flex-1 flex-col items-center gap-1.5"
        :title="`${m.label}: ${sar(m.net)}`"
      >
        <span class="h-4 text-[11px] font-semibold text-primary">
          {{ m.month === highlight && m.net > 0 ? compact(m.net) : "" }}
        </span>
        <span
          class="w-full max-w-7 rounded-t-md transition-[height] duration-500"
          :class="m.month === highlight ? 'bg-primary' : 'bg-primary/30'"
          :style="{ height: `${barHeight(m.net)}px` }"
        />
        <span class="max-w-full truncate text-[11px] text-fg-muted">{{ m.label }}</span>
      </li>
    </ol>

    <!-- Legend leads on the start; the monthly average trails on the end. -->
    <footer class="flex flex-wrap items-center justify-between gap-2 text-xs">
      <span v-if="highlight != null" class="flex items-center gap-1.5 text-fg">
        <span class="size-2.5 rounded-[3px] bg-primary" />
        {{ t(isCurrentYear ? "guide.earnings.legend_current" : "guide.earnings.legend_last", { month: highlightLabel }) }}
      </span>
      <span class="text-fg-muted">{{ t("guide.earnings.average", { amount: sar(average) }) }}</span>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronDown } from "@mdi/js";
import type { EarningMonth } from "~/composables/useGuideEarnings";

const props = defineProps<{ months: EarningMonth[]; year: number; years: number[] }>();
const emit = defineEmits<{ "update:year": [value: number] }>();

const { t, locale } = useI18n();
const { sar } = useMoney();

/** Tallest bar, in px (the column also holds a value and a month label). */
const MAX_BAR = 175;

const isCurrentYear = computed(() => props.year === new Date().getFullYear());

/** The current month this year; the last month with earnings in past years. */
const highlight = computed<number | null>(() => {
  if (isCurrentYear.value) return new Date().getMonth();
  const last = [...props.months].reverse().find((m) => m.net > 0);
  return last ? last.month : null;
});

const highlightLabel = computed(() =>
  highlight.value == null
    ? ""
    : formatDisplayDate(new Date(Date.UTC(props.year, highlight.value, 15)), locale.value, { month: "long", timeZone: EVENT_TIME_ZONE })
);

const peak = computed(() => Math.max(0, ...props.months.map((m) => m.net)));

/** Average over the months that have passed (or the whole past year). */
const average = computed(() => {
  const upto = isCurrentYear.value ? new Date().getMonth() + 1 : 12;
  const total = props.months.slice(0, upto).reduce((sum, m) => sum + Math.max(0, m.net), 0);
  return Math.round(total / upto);
});

function barHeight(value: number) {
  if (!peak.value || value <= 0) return 4;
  return Math.max(4, Math.round((value / peak.value) * MAX_BAR));
}

/** 6800 → "6.8k". */
function compact(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(value);
}
</script>
