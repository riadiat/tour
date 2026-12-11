<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.requests.title')" :subtitle="t('company.requests.subtitle')">
      <template #actions>
        <CompanyButton :to="to('/offers')" variant="outline">{{ t("company.offers.title") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <!-- Back here after an offer was sent from /requests/[id]/offer. -->
    <CompanyNotice v-if="route.query.sent" tone="success">{{ t("company.offer.sent") }}</CompanyNotice>

    <!-- License expired (or not approved): offers are refused with 403. -->
    <CompanyNotice v-if="!canOperate" tone="warning">
      {{ t(licenseExpired ? "company.requests.license_expired" : "company.requests.cannot_operate") }}
    </CompanyNotice>

    <CompanyChipTabs v-model="filter" :options="tabs" />

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <label v-if="cities.length > 1" class="block w-full sm:w-[220px]">
        <span class="sr-only">{{ t("company.requests.city_filter") }}</span>
        <select
          v-model="cityId"
          class="w-full rounded-tile border border-border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:shadow-focus-teal"
        >
          <option value="">{{ t("company.requests.all_cities") }}</option>
          <option v-for="c in cities" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </label>
      <CompanySearchField v-model="search" :placeholder="t('company.requests.search')" />
    </div>

    <CompanyComingSoon v-if="unavailable" section />

    <CompanyLoadState
      v-else
      :pending="pending && !loaded"
      :error="!!error && !loaded"
      :empty="!visible.length"
      :empty-text="search || cityId ? t('company.requests.empty') : t(`company.requests.none.${filter}`)"
      @retry="refresh()"
    >
      <CompanyRequestsTable :rows="visible" :pager="pager" :can-operate="canOperate" />
    </CompanyLoadState>

    <CompanyNotice tone="info">{{ t("company.requests.note") }}</CompanyNotice>
  </div>
</template>

<script setup lang="ts">
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { RequestStatus } from "~/types/company";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const route = useRoute();
const { t, locale } = useI18n();
const { to } = useCompanyDashboard();
const { visible, pager, counts, filter, cityId, search, loaded, pending, error, unavailable, refresh } = useCompanyRequests();
const { company, canOperate, licenseExpired } = useCompanyProfile();

const TABS: RequestStatus[] = ["open", "offered", "accepted", "expired"];
const tabs = computed<ChipTab<RequestStatus>[]>(() =>
  TABS.map((s) => ({ value: s, label: t(`company.requests.filters.${s}`), badge: counts.value[s] || undefined }))
);

/** The company's own city first, then its destinations (from company/profile). */
const cities = computed(() => {
  const out: { id: string; name: string }[] = [];
  const add = (v: unknown) => {
    const c = rawObj(v);
    const id = rawStr(c?.id);
    const name = rawText(c?.name, locale.value);
    if (id && name && !out.some((x) => x.id === id)) out.push({ id, name });
  };
  add(company.value.city);
  (Array.isArray(company.value.destinations) ? company.value.destinations : []).forEach(add);
  return out;
});

useSeoMeta({ title: () => t("company.requests.title") });
</script>
