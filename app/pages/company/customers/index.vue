<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.nav.customers')" :subtitle="t('company.customers.subtitle')">
      <template v-if="!unavailable" #actions>
        <CompanyButton variant="outline" :icon="mdiMicrosoftExcel" :disabled="!filtered.length" @click="exportCsv">
          {{ t("company.common.export_excel") }}
        </CompanyButton>
      </template>
    </CompanyPageHeader>

    <CompanyComingSoon v-if="unavailable" section />

    <template v-else>
      <CompanyStatGrid :stats="stats" />

      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <CompanyChipTabs v-model="filter" :options="tabs" shape="rounded" />
        <CompanySearchField v-model="search" :placeholder="t('company.customers.search')" />
      </div>

      <CompanyLoadState
        :pending="pending && !rows.length"
        :error="error"
        :empty="!visible.length"
        :empty-text="t('company.customers.empty')"
        @retry="refresh()"
      >
        <CompanyDataTable :columns="columns" :rows="visible" row-key="id" :striped="false" divided min-width="960px">
          <template #cell-name="{ row }">
            <!-- Avatar leads on the start edge, then the name and city. -->
            <div class="flex items-center gap-3">
              <CompanyAvatar :name="row.name" :src="row.avatar" />
              <div class="min-w-0">
                <p class="font-bold text-fg">{{ row.name }}</p>
                <p v-if="row.city" class="text-xs text-fg-muted">{{ row.city }}</p>
              </div>
            </div>
          </template>
          <template #cell-type="{ row }">
            <CompanyStatusBadge v-if="row.type" :label="row.typeLabel" :tone="CUSTOMER_TYPE_TONES[row.type]" />
            <span v-else>—</span>
          </template>
          <template #cell-trips="{ value }">{{ value ?? "—" }}</template>
          <template #cell-lastTrip="{ value }">{{ value || "—" }}</template>
          <template #cell-spent="{ value }">{{ value == null ? "—" : sar(value) }}</template>
          <template #cell-rating="{ value }">
            <span v-if="value" class="text-accent">★ {{ Number(value).toFixed(1) }}</span>
            <span v-else>—</span>
          </template>
          <template #cell-phone="{ value }"><span dir="ltr">{{ value || "—" }}</span></template>
          <template #cell-actions="{ row }">
            <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
              <template v-if="row.chat">
                <a :href="row.chat" target="_blank" rel="noopener" class="font-semibold text-primary hover:text-primary-deep">
                  {{ t("company.customers.message") }}
                </a>
                <span class="text-fg-subtle" aria-hidden="true">·</span>
              </template>
              <NuxtLink :to="{ path: to('/bookings'), query: { q: row.name } }" class="text-fg hover:text-primary-deep">
                {{ t("company.customers.profile") }}
              </NuxtLink>
            </span>
          </template>
          <template #footer>
            <CompanyPagerBar :pager="pager" />
          </template>
        </CompanyDataTable>
      </CompanyLoadState>

      <CompanyNotice tone="info" :icon="mdiLockOutline">{{ t("company.customers.note") }}</CompanyNotice>
    </template>
  </div>
</template>

<script setup lang="ts">
import { mdiLockOutline, mdiMicrosoftExcel } from "@mdi/js";
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import { CUSTOMER_TYPE_TONES } from "~/composables/useCompanyCustomers";
import type { CustomerFilter } from "~/composables/useCompanyCustomers";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
const { to } = useCompanyDashboard();
const { sar } = useMoney();
const { rows, filtered, visible, pager, stats, filter, search, pending, error, unavailable, refresh } = useCompanyCustomers();

const FILTERS: CustomerFilter[] = ["all", "individual", "family", "company", "returning"];
const tabs = computed<ChipTab<CustomerFilter>[]>(() =>
  FILTERS.map((f) => ({ value: f, label: t(`company.customers.filters.${f}`) }))
);

const COLS = ["name", "type", "trips", "lastTrip", "spent", "rating", "phone", "actions"] as const;
const columns = computed<TableColumn[]>(() =>
  COLS.map((key) => ({ key, label: t(`company.customers.cols.${key}`), class: key === "name" ? "min-w-[200px]" : undefined }))
);

function exportCsv() {
  downloadCsv(
    "customers.csv",
    COLS.slice(0, -1).map((k) => t(`company.customers.cols.${k}`)),
    filtered.value.map((r) => [r.name, r.typeLabel, r.trips ?? "", r.lastTrip, r.spent ?? "", r.rating ?? "", r.phone])
  );
}

useSeoMeta({ title: () => t("company.nav.customers") });
</script>
