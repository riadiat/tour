<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader :title="t('guide.earnings.title')" :subtitle="t('guide.earnings.subtitle')">
      <template #actions>
        <CompanyButton variant="outline" class="!font-semibold" :disabled="!earnings?.rows.length" @click="exportStatement">
          {{ t("guide.earnings.export") }}
        </CompanyButton>
      </template>
    </CompanyPageHeader>

    <!-- Loading (first load only) -->
    <div v-if="pending && !loaded" class="flex flex-col gap-5" aria-busy="true" :aria-label="t('guide.loading')">
      <div class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <div v-for="n in 4" :key="n" class="h-[120px] animate-pulse rounded-card bg-surface-muted" />
      </div>
      <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div class="h-[370px] animate-pulse rounded-card bg-surface-muted" />
        <div class="h-[370px] animate-pulse rounded-card bg-surface-muted" />
      </div>
    </div>

    <!-- The endpoint isn't live yet: say so instead of showing an error. -->
    <p
      v-else-if="unavailable"
      class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted"
    >
      {{ t("guide.earnings.unavailable") }}
    </p>

    <!-- Error: nothing is shown in place of the real figures. -->
    <div
      v-else-if="error && !loaded"
      class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
      role="alert"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.earnings.load_error") }}</p>
      <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <template v-else-if="earnings">
      <CompanyStatGrid :stats="kpis" />

      <!-- Chart leads on the start; the balance column trails on the end. -->
      <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <GuideEarningsChart v-model:year="year" :months="earnings.months" :years="years" />

        <div class="flex flex-col gap-5">
          <GuideEarningsWithdraw
            :available="earnings.available"
            :bank="earnings.bank"
            :auto-payout="earnings.autoPayout"
            :last-payout="earnings.lastPayout"
            :busy="withdrawing"
            :error="withdrawError"
            :done="withdrawn"
            @withdraw="onWithdraw"
          />
          <GuideEarningsSources v-if="earnings.sources.length" :title="sourcesTitle" :sources="earnings.sources" />
        </div>
      </div>

      <section class="flex flex-col gap-4">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-lg font-bold text-fg">{{ t("guide.earnings.recent") }}</h2>
          <button
            v-if="earnings.rows.length > RECENT"
            type="button"
            class="text-sm text-primary transition hover:text-primary-deep"
            @click="showAll = !showAll"
          >
            {{ showAll ? t("guide.earnings.show_less") : t("guide.view_all") }}
          </button>
        </div>

        <GuideEarningsTable v-if="earnings.rows.length" :rows="visibleRows" />
        <p v-else class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted">
          {{ t("guide.earnings.empty") }}
        </p>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { CompanyStat } from "~/types/company";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

/** Rows shown before "View all". */
const RECENT = 5;

const { t, locale } = useI18n();
const { sar } = useMoney();
const { year, years, earnings, loaded, pending, error, unavailable, refresh, withdraw, withdrawing, withdrawError } =
  useGuideEarnings();

const showAll = ref(false);
const withdrawn = ref(false);

/** The month the KPIs describe: this month, or December of a past year. */
const focusMonth = computed(() => (year.value === new Date().getFullYear() ? new Date().getMonth() : 11));

const monthName = (offset = 0) =>
  formatDisplayDate(new Date(Date.UTC(year.value, focusMonth.value + offset, 15)), locale.value, {
    month: "long",
    timeZone: EVENT_TIME_ZONE,
  });

const money = (n: number | null | undefined) => (n == null ? "—" : sar(n));

// Reading order: the withdrawable balance leads on the start edge.
const kpis = computed<CompanyStat[]>(() => {
  const e = earnings.value;
  if (!e) return [];
  const change = e.monthChange;
  return [
    { key: "available", label: t("guide.earnings.kpi.available"), value: money(e.available), tone: "teal" },
    {
      key: "month",
      label: t("guide.earnings.kpi.month", { month: monthName() }),
      value: money(e.monthTotal),
      caption:
        change == null ? undefined : t("guide.earnings.kpi.month_change", { n: `${change > 0 ? "+" : ""}${change}`, month: monthName(-1) }),
    },
    { key: "pending", label: t("guide.earnings.kpi.pending"), value: money(e.pending), caption: t("guide.earnings.kpi.pending_note") },
    { key: "year", label: t("guide.earnings.kpi.year", { year: year.value }), value: money(e.yearTotal) },
  ];
});

const sourcesTitle = computed(() => t("guide.earnings.sources_title", { month: monthName() }));

const visibleRows = computed(() => {
  const rows = earnings.value?.rows ?? [];
  return showAll.value ? rows : rows.slice(0, RECENT);
});

async function onWithdraw() {
  const amount = earnings.value?.available;
  if (!amount || !window.confirm(t("guide.earnings.withdraw_confirm", { amount: sar(amount) }))) return;
  withdrawn.value = await withdraw();
}

/** Downloads the loaded year's transactions as a CSV statement (Excel-friendly BOM). */
function exportStatement() {
  const rows = earnings.value?.rows ?? [];
  if (!rows.length) return;
  const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["date", "description", "type", "gross", "fee", "net", "status"].map((k) => t(`guide.earnings.col.${k}`));
  const lines = rows.map((r) =>
    [
      r.at.slice(0, 10),
      r.description,
      t(`guide.earnings.type.${r.type}`),
      r.gross ?? "",
      r.fee ?? "",
      r.net ?? "",
      r.statusLabel || t(`guide.earnings.status.${r.status}`),
    ]
      .map(cell)
      .join(",")
  );
  const blob = new Blob([`﻿${[header.map(cell).join(","), ...lines].join("\r\n")}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: `earnings-${year.value}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}

watch(year, () => {
  showAll.value = false;
  withdrawn.value = false;
});

useSeoMeta({ title: () => t("guide.earnings.title") });
</script>
