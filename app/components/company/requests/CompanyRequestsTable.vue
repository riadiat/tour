<template>
  <CompanyDataTable :columns="columns" :rows="rows" row-key="id" min-width="980px" divided :striped="false">
    <template #cell-reference="{ row }">
      <NuxtLink :to="offerTo(row.id)" class="font-semibold text-fg transition hover:text-primary-deep" dir="ltr">
        {{ row.reference }}
      </NuxtLink>
    </template>

    <template #cell-destination="{ row }">
      <span class="text-fg">{{ row.destination }}</span>
    </template>

    <template #cell-type="{ row }">
      <CompanyStatusBadge v-if="row.type" :label="row.type.label" :tone="row.type.tone" />
      <span v-else class="text-fg-muted">—</span>
    </template>

    <template #cell-people="{ row }">
      <span class="whitespace-nowrap text-fg-muted">{{ row.people || "—" }}</span>
    </template>

    <template #cell-dates="{ row }">
      <span class="whitespace-nowrap text-fg-muted">{{ row.dates || "—" }}</span>
    </template>

    <template #cell-budget="{ row }">
      <span class="whitespace-nowrap font-semibold text-fg">{{ row.budget || "—" }}</span>
    </template>

    <template #cell-deadline="{ row }">
      <div class="flex flex-col items-start gap-1">
        <CompanyStatusBadge :label="row.deadline.label" :tone="row.deadline.tone" />
        <span v-if="row.myOffer?.total" class="text-xs text-fg-muted">{{ t("company.requests.my_total", { total: row.myOffer.total }) }}</span>
        <span v-else-if="row.status === 'open' && row.deadlineAt" class="text-xs text-fg-muted">{{ row.deadlineAt }}</span>
        <span v-if="row.offersCount" class="text-xs text-fg-muted">{{ t("company.requests.offers_count", { n: row.offersCount }, row.offersCount) }}</span>
      </div>
    </template>

    <template #cell-action="{ row }">
      <CompanyButton
        :to="offerTo(row.id)"
        size="sm"
        :variant="row.canOffer && canOperate ? 'primary' : 'outline'"
        class="whitespace-nowrap"
      >
        {{ row.canOffer && canOperate ? t("company.requests.send_offer") : t("company.requests.details") }}
      </CompanyButton>
    </template>

    <template #footer>
      <CompanyPagerBar :pager="pager" />
    </template>
  </CompanyDataTable>
</template>

<script setup lang="ts">
// Customer-requests table (`/company/requests`), laid out like the guide's
// GuideRequestsTable. The action column offers "send offer" only while the
// request takes offers (`can_offer`) and the company may operate
// (`can_operate`: approved, licence not expired); otherwise "details".
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import type { CompanyPager } from "~/composables/useCompanyList";
import type { CompanyRequestItem } from "~/composables/useCompanyRequests";

defineProps<{ rows: CompanyRequestItem[]; pager: CompanyPager; canOperate: boolean }>();

const { t } = useI18n();
const { to } = useCompanyDashboard();

const offerTo = (id: string) => to(`/requests/${id}/offer`);

const columns = computed<TableColumn[]>(() => [
  { key: "reference", label: t("company.requests.col.reference"), class: "w-[130px]" },
  { key: "destination", label: t("company.requests.col.destination"), class: "w-[110px]" },
  { key: "type", label: t("company.requests.col.type"), class: "w-[110px]" },
  { key: "people", label: t("company.requests.col.people"), class: "w-[110px]" },
  { key: "dates", label: t("company.requests.col.dates"), class: "w-[150px]" },
  { key: "budget", label: t("company.requests.col.budget"), class: "w-[140px]" },
  { key: "deadline", label: t("company.requests.col.deadline"), class: "w-[170px]" },
  { key: "action", label: "" },
]);
</script>
