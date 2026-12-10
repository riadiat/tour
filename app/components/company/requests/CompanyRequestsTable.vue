<template>
  <CompanyDataTable :columns="columns" :rows="pageRows" row-key="id" min-width="980px" divided :striped="false">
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
        <span v-if="row.deadlineAt" class="text-xs text-fg-muted">{{ row.deadlineAt }}</span>
      </div>
    </template>

    <template #cell-action="{ row }">
      <CompanyButton
        :to="offerTo(row.id)"
        size="sm"
        :variant="row.canOffer ? 'primary' : 'outline'"
        class="whitespace-nowrap"
      >
        {{ row.canOffer ? t("company.requests.send_offer") : t("company.requests.details") }}
      </CompanyButton>
    </template>

    <template #footer>
      <!-- Count leads on the start; prev/next trail on the end. -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-meta text-fg-muted">
          {{ t("company.common.showing", { from: pageRows.length ? (page - 1) * PAGE_SIZE + 1 : 0, to: (page - 1) * PAGE_SIZE + pageRows.length, total: rows.length }) }}
        </p>
        <div class="flex items-center gap-2">
          <CompanyButton variant="outline" size="sm" :disabled="page === 1" @click="page--">
            {{ t("company.common.prev") }}
          </CompanyButton>
          <CompanyButton variant="outline" size="sm" :disabled="page === pages" @click="page++">
            {{ t("company.common.next") }}
          </CompanyButton>
        </div>
      </div>
    </template>
  </CompanyDataTable>
</template>

<script setup lang="ts">
// Customer-requests table (`/company/requests`), laid out like the guide's
// GuideRequestsTable. The action column offers "send offer" only while the
// request takes offers (`can_offer`).
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import type { CompanyRequestItem } from "~/composables/useCompanyRequests";

const props = defineProps<{ rows: CompanyRequestItem[] }>();

const { t } = useI18n();
const { to } = useCompanyDashboard();

const PAGE_SIZE = 8;
const page = ref(1);
const pages = computed(() => Math.max(1, Math.ceil(props.rows.length / PAGE_SIZE)));
const pageRows = computed(() => props.rows.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE));

// A new filter/search result starts from the first page.
watch(() => props.rows, () => (page.value = 1));

const offerTo = (id: string) => to(`/requests/${id}/offer`);

const columns = computed<TableColumn[]>(() => [
  { key: "reference", label: t("company.requests.col.reference"), class: "w-[130px]" },
  { key: "destination", label: t("company.requests.col.destination"), class: "w-[110px]" },
  { key: "type", label: t("company.requests.col.type"), class: "w-[110px]" },
  { key: "people", label: t("company.requests.col.people"), class: "w-[90px]" },
  { key: "dates", label: t("company.requests.col.dates"), class: "w-[150px]" },
  { key: "budget", label: t("company.requests.col.budget"), class: "w-[140px]" },
  { key: "deadline", label: t("company.requests.col.deadline"), class: "w-[170px]" },
  { key: "action", label: "" },
]);
</script>
