<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.offers.title')" :subtitle="t('company.offers.subtitle')" :breadcrumb="breadcrumb" />

    <!-- Guide: offers sent / accepted / win rate from the list's `meta`. -->
    <CompanyStatGrid v-if="kpis.length" :stats="kpis" />

    <CompanyChipTabs v-model="filter" :options="tabs" />

    <CompanyComingSoon v-if="unavailable" section />

    <CompanyLoadState
      v-else
      :pending="pending && !rows.length"
      :error="!!error && !rows.length"
      :empty="!visible.length"
      :empty-text="t('company.offers.empty')"
      @retry="refresh()"
    >
      <CompanyDataTable :columns="columns" :rows="visible" row-key="id" min-width="900px" divided :striped="false">
        <template #cell-request="{ row }">
          <div v-if="row.request" class="flex flex-col">
            <NuxtLink
              :to="requestTo(row.request.id)"
              class="font-semibold text-fg transition hover:text-primary-deep"
              dir="ltr"
            >
              {{ row.request.reference }}
            </NuxtLink>
            <span class="text-xs text-fg-muted">{{ [row.request.destination, row.request.type].filter(Boolean).join(" · ") }}</span>
          </div>
          <span v-else class="text-fg-muted">—</span>
        </template>
        <template #cell-trip="{ row }">
          <div class="flex flex-col text-fg-muted">
            <span class="whitespace-nowrap">{{ row.request?.dates || "—" }}</span>
            <span v-if="row.request?.travelers" class="text-xs">{{ row.request.travelers }}</span>
          </div>
        </template>
        <template #cell-price="{ row }"><span class="whitespace-nowrap">{{ row.price || "—" }}</span></template>
        <template #cell-total="{ row }"><span class="whitespace-nowrap font-semibold text-fg">{{ row.total || "—" }}</span></template>
        <template #cell-progress="{ row }">
          <CompanyStatusBadge :label="row.progress.label" :tone="row.progress.tone" />
        </template>
        <template #cell-valid="{ row }"><span class="whitespace-nowrap text-fg-muted">{{ row.validUntil || "—" }}</span></template>
        <template #cell-sent="{ row }"><span class="whitespace-nowrap text-fg-muted">{{ row.createdAt || "—" }}</span></template>
        <template #footer>
          <CompanyPagerBar :pager="pager" />
        </template>
      </CompanyDataTable>
    </CompanyLoadState>

    <CompanyNotice tone="info">{{ t("company.offers.note") }}</CompanyNotice>
  </div>
</template>

<script setup lang="ts">
// «عروضي»: every offer the provider sent — GET company/offers (company-cycle
// doc §3.6) or GET tours/guide/offers (offer cycle 2026-12-10 §3.2).
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import type { OfferFilter } from "~/composables/useCompanyOffers";
import type { CompanyStat } from "~/types/company";

const props = defineProps<{
  scope: "company" | "guide";
  /** Where a row's request opens. */
  requestTo: (id: string) => string;
  breadcrumb?: { label: string; to?: string }[];
}>();

const { t } = useI18n();
const { rows, visible, pager, filter, counts, summary, pending, error, unavailable, refresh } = useCompanyOffers(props.scope);

const TABS: OfferFilter[] = ["all", "sent", "accepted", "declined", "expired"];
const tabs = computed<ChipTab<OfferFilter>[]>(() =>
  TABS.map((f) => ({ value: f, label: t(`company.offers.filters.${f}`), badge: counts.value[f] || undefined }))
);

const kpis = computed<CompanyStat[]>(() => {
  const s = summary.value;
  if (!s) return [];
  return [
    { key: "sent", label: t("guide.requests.kpi.sent"), value: String(s.sent) },
    { key: "accepted", label: t("guide.requests.kpi.accepted"), value: String(s.accepted) },
    { key: "win", label: t("guide.requests.kpi.win_rate"), value: s.winRate == null ? "—" : `${s.winRate}%`, tone: "accent" },
  ];
});

const columns = computed<TableColumn[]>(() => [
  { key: "request", label: t("company.offers.col.request"), class: "w-[170px]" },
  { key: "trip", label: t("company.offers.col.trip"), class: "w-[170px]" },
  { key: "price", label: t("company.offers.col.price"), class: "w-[120px]" },
  { key: "total", label: t("company.offers.col.total"), class: "w-[120px]" },
  { key: "progress", label: t("company.offers.col.progress"), class: "w-[140px]" },
  { key: "valid", label: t("company.offers.col.valid_until"), class: "w-[130px]" },
  { key: "sent", label: t("company.offers.col.sent_at") },
]);
</script>
