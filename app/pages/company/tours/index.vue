<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.tours.title')" :subtitle="t('company.tours.subtitle')">
      <template #actions>
        <CompanyButton :icon="mdiPlus" :to="to('/tours/new')">{{ t("company.tours.add") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <CompanyComingSoon v-if="unavailable" section />

    <template v-else>
      <CompanyStatGrid :stats="stats" />

      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <CompanyChipTabs v-model="filter" :options="tabs" shape="rounded" />
        <CompanySearchField v-model="search" :placeholder="t('company.tours.search')" />
      </div>

      <CompanyLoadState
        :pending="pending && !rows.length"
        :error="error"
        :empty="!visible.length"
        :empty-text="rows.length ? t('company.common.no_match') : t('company.tours.empty')"
        @retry="refresh()"
      >
        <CompanyDataTable :columns="columns" :rows="visible" row-key="id" :striped="false" divided min-width="940px">
          <template #cell-title="{ row }">
            <!-- Thumbnail leads on the start edge, then the name and city. -->
            <div class="flex items-center gap-3">
              <NuxtImg
                v-if="row.image"
                :src="row.image"
                format="webp"
                alt=""
                width="64"
                height="48"
                loading="lazy"
                class="h-12 w-16 shrink-0 rounded-lg object-cover"
              />
              <span v-else class="h-12 w-16 shrink-0 rounded-lg bg-surface-muted" aria-hidden="true" />
              <div class="min-w-0">
                <p class="font-bold text-fg">{{ row.title }}</p>
                <p v-if="row.city" class="text-xs text-fg-muted">{{ row.city }}</p>
              </div>
            </div>
          </template>
          <template #cell-type="{ row }">
            <CompanyStatusBadge :label="row.typeLabel" tone="purple" />
          </template>
          <template #cell-duration="{ value }">{{ value || "—" }}</template>
          <template #cell-price="{ value }">{{ value == null ? "—" : sar(value) }}</template>
          <template #cell-upcoming="{ value }">{{ value == null ? "—" : value }}</template>
          <template #cell-rating="{ value }">{{ value ? `★ ${Number(value).toFixed(1)}` : "—" }}</template>
          <template #cell-status="{ row }">
            <CompanyStatusBadge :label="row.statusLabel" :tone="LISTING_STATUS_TONES[row.status]" />
          </template>
          <template #cell-actions="{ row }">
            <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
              <NuxtLink :to="to(`/tours/new?id=${row.id}`)" class="font-semibold text-primary-deep hover:underline">
                {{ t("company.tours.edit") }}
              </NuxtLink>
              <span class="text-fg-subtle" aria-hidden="true">·</span>
              <NuxtLink :to="to('/reports')" class="text-fg hover:text-primary-deep">{{ t("company.tours.stats_link") }}</NuxtLink>
            </span>
          </template>
          <template #footer>
            <CompanyPagerBar :pager="pager" />
          </template>
        </CompanyDataTable>
      </CompanyLoadState>

      <CompanyNotice tone="info">{{ t("company.tours.note") }}</CompanyNotice>
    </template>
  </div>
</template>

<script setup lang="ts">
import { mdiPlus } from "@mdi/js";
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import { LISTING_STATUS_TONES } from "~/composables/useCompanyTours";
import type { TourFilter } from "~/composables/useCompanyTours";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
const { to } = useCompanyDashboard();
const { sar } = useMoney();
const { rows, visible, pager, stats, filter, search, total, pending, error, unavailable, refresh } = useCompanyTours();

const FILTERS: TourFilter[] = ["all", "published", "pending", "draft", "paused"];
const tabs = computed<ChipTab<TourFilter>[]>(() =>
  FILTERS.map((f) => ({
    value: f,
    label: t(`company.tours.filters.${f}`),
    badge: f === "all" ? total.value || undefined : undefined,
  }))
);

const columns = computed<TableColumn[]>(() => [
  { key: "title", label: t("company.tours.cols.title"), class: "min-w-[240px]" },
  { key: "type", label: t("company.tours.cols.type") },
  { key: "duration", label: t("company.tours.cols.duration") },
  { key: "price", label: t("company.tours.cols.price") },
  { key: "upcoming", label: t("company.tours.cols.upcoming") },
  { key: "rating", label: t("company.tours.cols.rating") },
  { key: "status", label: t("company.tours.cols.status") },
  { key: "actions", label: t("company.tours.cols.actions") },
]);

useSeoMeta({ title: () => t("company.tours.title") });
</script>
