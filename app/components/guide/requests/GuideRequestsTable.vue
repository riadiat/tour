<template>
  <CompanyDataTable :columns="columns" :rows="pageRows" row-key="id" min-width="980px" divided :striped="false">
    <template #cell-title="{ row }">
      <div class="flex flex-col items-start gap-1">
        <NuxtLink :to="detailTo(row.id)" class="font-semibold text-fg transition hover:text-primary-deep">
          {{ row.title || t("guide.requests.untitled") }}
        </NuxtLink>
        <CompanyStatusBadge v-if="row.type" :label="row.type.label" :tone="row.type.tone" />
      </div>
    </template>

    <template #cell-client="{ row }">
      <p class="font-bold text-fg">{{ row.client || "—" }}</p>
      <p v-if="row.clientMeta" class="text-xs text-fg-muted">{{ row.clientMeta }}</p>
    </template>

    <template #cell-city="{ row }">
      <span class="text-fg-muted">{{ row.city || "—" }}</span>
    </template>

    <template #cell-dates="{ row }">
      <span class="whitespace-nowrap text-fg-muted">{{ row.dates || "—" }}</span>
    </template>

    <template #cell-group="{ row }">
      <span class="whitespace-nowrap text-fg-muted">{{ row.group || "—" }}</span>
    </template>

    <template #cell-budget="{ row }">
      <span class="whitespace-nowrap font-semibold text-fg">{{ row.budget || "—" }}</span>
    </template>

    <template #cell-deadline="{ row }">
      <div class="flex flex-col items-start gap-1">
        <CompanyStatusBadge :label="row.deadline.label" :tone="row.deadline.tone" />
        <!-- The guide's own offer: its total and where it stands. -->
        <span v-if="row.myOffer?.total" class="whitespace-nowrap text-xs text-fg-muted">
          {{ t("guide.requests.my_total", { total: row.myOffer.total }) }}
        </span>
      </div>
    </template>

    <template #cell-action="{ row }">
      <CompanyButton
        :to="detailTo(row.id)"
        size="sm"
        :variant="row.canOffer ? 'primary' : 'outline'"
        class="whitespace-nowrap"
      >
        {{ row.canOffer ? t("guide.requests.send_offer") : t("guide.requests.view") }}
      </CompanyButton>
    </template>

    <template #footer>
      <!-- Count leads on the start; prev/next trail on the end. -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-meta text-fg-muted">
          {{ plural(t, matched ? "guide.requests.showing_matched" : "guide.requests.showing", rows.length, { shown: pageRows.length, total: rows.length }) }}
        </p>
        <div class="flex items-center gap-2">
          <CompanyButton variant="outline" size="sm" :disabled="page === 1" @click="page--">
            {{ t("guide.requests.prev") }}
          </CompanyButton>
          <CompanyButton variant="outline" size="sm" :disabled="page === pages" @click="page++">
            {{ t("guide.requests.next") }}
          </CompanyButton>
        </div>
      </div>
    </template>
  </CompanyDataTable>
</template>

<script setup lang="ts">
// Client-requests table (`/guide/requests`). Columns follow the design's
// right-to-left order; the action column takes the remaining width on the end.
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";
import type { GuideRequestItem } from "~/composables/useGuideRequests";

const props = defineProps<{
  rows: GuideRequestItem[];
  /** The "matched for me" tab — only changes the footer count wording. */
  matched?: boolean;
}>();

const { t } = useI18n();
const localePath = useLocalePath();

const PAGE_SIZE = 8;
const page = ref(1);
const pages = computed(() => Math.max(1, Math.ceil(props.rows.length / PAGE_SIZE)));
const pageRows = computed(() => props.rows.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE));

// A new filter/search result starts from the first page.
watch(() => props.rows, () => (page.value = 1));

const detailTo = (id: string) => localePath(`/guide/requests/${id}`);

const columns = computed<TableColumn[]>(() => [
  { key: "title", label: t("guide.requests.col.request"), class: "w-[210px]" },
  { key: "client", label: t("guide.requests.col.client"), class: "w-[140px]" },
  { key: "city", label: t("guide.requests.col.city"), class: "w-[70px]" },
  { key: "dates", label: t("guide.requests.col.date"), class: "w-[105px]" },
  { key: "group", label: t("guide.requests.col.count"), class: "w-[75px]" },
  { key: "budget", label: t("guide.requests.col.budget"), class: "w-[85px]" },
  { key: "deadline", label: t("guide.requests.col.deadline"), class: "w-[120px]" },
  { key: "action", label: "" },
]);
</script>
