<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.requests.title')" :subtitle="t('company.requests.subtitle')" />

    <!-- GET company/requests isn't wired yet (see useCompanyRequests). -->
    <CompanyComingSoon v-if="!available" section />

    <template v-else>
    <CompanyStatGrid :stats="stats" />

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <CompanyChipTabs v-model="filter" :options="tabs" />
      <label class="relative block w-full lg:w-[280px]">
        <span class="sr-only">{{ t("company.requests.search") }}</span>
        <AppIcon :path="mdiMagnify" :size="18" class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
        <input
          v-model="search"
          type="search"
          :placeholder="t('company.requests.search')"
          class="w-full rounded-[10px] border border-border bg-surface py-2.5 pe-3.5 ps-10 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
        />
      </label>
    </div>

    <div v-if="visible.length" class="flex flex-col gap-3">
      <CompanyRequestCard
        v-for="request in visible"
        :key="request.id"
        :request="request"
        :offer-to="to(`/requests/${request.id}/offer`)"
      />
    </div>
    <p v-else class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted">
      {{ t("company.requests.empty") }}
    </p>

    <CompanyNotice tone="info">{{ t("company.requests.note") }}</CompanyNotice>
    </template>
  </div>
</template>

<script setup lang="ts">
import { mdiMagnify } from "@mdi/js";
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { RequestFilter } from "~/composables/useCompanyRequests";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
const { to } = useCompanyDashboard();
const { available, stats, visible, filter, search, countOf } = useCompanyRequests();

const FILTERS: RequestFilter[] = ["all", "new", "offered", "accepted", "closed"];
const tabs = computed<ChipTab<RequestFilter>[]>(() =>
  FILTERS.map((f) => ({
    value: f,
    label: t(`company.requests.filters.${f}`),
    badge: f === "new" ? countOf("new") : undefined,
  }))
);

useSeoMeta({ title: () => t("company.requests.title") });
</script>
