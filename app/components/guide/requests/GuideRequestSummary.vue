<template>
  <CompanySectionCard>
    <template #title>
      <div class="flex flex-col items-start gap-2">
        <h2 class="text-lg font-bold text-fg">{{ request.title || t("guide.requests.untitled") }}</h2>
        <div class="flex flex-wrap items-center gap-2">
          <CompanyStatusBadge v-if="request.type" :label="request.type.label" :tone="request.type.tone" />
          <CompanyStatusBadge :label="request.deadline.label" :tone="request.deadline.tone" />
        </div>
      </div>
    </template>

    <CompanyKeyValueList :rows="rows" />

    <div v-for="block in blocks" :key="block.label" class="mt-5 border-t border-border pt-4">
      <p class="mb-1.5 text-sm font-semibold text-fg">{{ block.label }}</p>
      <p class="whitespace-pre-line text-sm leading-6 text-fg-muted">{{ block.value }}</p>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
// The client's request as the guide sees it (detail page, start column).
import type { KeyValueRow } from "~/components/company/CompanyKeyValueList.vue";
import type { GuideRequestItem } from "~/composables/useGuideRequests";

const props = defineProps<{ request: GuideRequestItem }>();

const { t } = useI18n();

const rows = computed<KeyValueRow[]>(() => {
  const r = props.request;
  const client = [r.client, r.clientMeta].filter(Boolean).join(" · ");
  return [
    { label: t("guide.requests.f.reference"), value: r.reference },
    { label: t("guide.requests.col.client"), value: client },
    { label: t("guide.requests.col.city"), value: r.city },
    { label: t("guide.requests.col.date"), value: r.dates },
    { label: t("guide.requests.col.count"), value: r.group },
    { label: t("guide.requests.col.budget"), value: r.budget },
    ...r.details,
    { label: t("guide.requests.f.offers_count"), value: r.offersCount == null ? "" : String(r.offersCount) },
    { label: t("guide.requests.f.deadline"), value: r.deadlineAt },
  ].filter((row) => row.value);
});

const blocks = computed(() =>
  [
    { label: t("guide.requests.f.idea"), value: props.request.idea },
    { label: t("guide.requests.f.notes"), value: props.request.notes },
  ].filter((b) => b.value)
);
</script>
