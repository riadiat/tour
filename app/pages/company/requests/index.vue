<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.requests.title')" :subtitle="t('company.requests.subtitle')" />

    <!-- Back here after an offer was sent from /requests/[id]/offer. -->
    <CompanyNotice v-if="route.query.sent" tone="success">{{ t("company.offer.sent") }}</CompanyNotice>

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <CompanyChipTabs v-model="filter" :options="tabs" />
      <CompanySearchField v-model="search" :placeholder="t('company.requests.search')" />
    </div>

    <CompanyLoadState
      :pending="pending && !loaded"
      :error="error && !loaded"
      :empty="!visible.length"
      :empty-text="requests.length ? t('company.requests.empty') : t('company.requests.none')"
      @retry="refresh()"
    >
      <CompanyRequestsTable :rows="visible" />
    </CompanyLoadState>

    <CompanyNotice tone="info">{{ t("company.requests.note") }}</CompanyNotice>
  </div>
</template>

<script setup lang="ts">
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { RequestFilter } from "~/composables/useCompanyRequests";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const route = useRoute();
const { t } = useI18n();
const { requests, visible, filter, search, countOf, loaded, pending, error, refresh } = useCompanyRequests();

const FILTERS: RequestFilter[] = ["all", "new", "offered", "accepted", "closed"];
const tabs = computed<ChipTab<RequestFilter>[]>(() =>
  FILTERS.map((f) => ({
    value: f,
    label: t(`company.requests.filters.${f}`),
    badge: f === "new" ? countOf("new") || undefined : undefined,
  }))
);

useSeoMeta({ title: () => t("company.requests.title") });
</script>
