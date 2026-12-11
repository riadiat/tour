<template>
  <!-- The company's own offer, as the customer sees it in "compare offers". -->
  <CompanySectionCard>
    <template #title>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-lg font-bold text-fg">{{ title ?? t("company.offers.mine") }}</h2>
        <CompanyStatusBadge :label="offer.progress.label" :tone="offer.progress.tone" />
      </div>
    </template>

    <CompanyKeyValueList :rows="rows" />

    <div v-for="block in lists" :key="block.label" class="mt-5 border-t border-border pt-4">
      <p class="mb-1.5 text-sm font-semibold text-fg">{{ block.label }}</p>
      <ul class="flex list-disc flex-col gap-1 ps-5 text-sm leading-6 text-fg-muted">
        <li v-for="line in block.items" :key="line" dir="auto">{{ line }}</li>
      </ul>
    </div>

    <div v-if="offer.notes" class="mt-5 border-t border-border pt-4">
      <p class="mb-1.5 text-sm font-semibold text-fg">{{ t("company.offer.fields.notes") }}</p>
      <p class="whitespace-pre-line text-sm leading-6 text-fg-muted" dir="auto">{{ offer.notes }}</p>
    </div>

    <CompanyNotice v-if="offer.progress.value === 'accepted'" tone="success" class="mt-5">
      {{ t("company.offers.accepted_note") }}
    </CompanyNotice>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { KeyValueRow } from "~/components/company/CompanyKeyValueList.vue";
import type { CompanyOfferItem } from "~/composables/useCompanyOffers";

const props = defineProps<{ offer: CompanyOfferItem; title?: string }>();
const { t } = useI18n();

const rows = computed<KeyValueRow[]>(() => {
  const o = props.offer;
  return [
    { label: t("company.offers.col.price"), value: o.price },
    { label: t("company.offer.fields.child_price"), value: o.childPrice },
    { label: t("company.offers.col.total"), value: o.total },
    { label: t("guide.offer.duration"), value: o.duration },
    {
      label: t("company.offer.fields.free_cancellation_days"),
      value: o.freeCancellationDays != null ? t("company.offers.days", { n: o.freeCancellationDays }, o.freeCancellationDays) : "",
    },
    { label: t("company.offers.col.valid_until"), value: o.validUntil },
    { label: t("company.offers.col.sent_at"), value: o.createdAt },
  ].filter((r) => r.value);
});

const lists = computed(() =>
  [
    { label: t("guide.offer.stops"), items: props.offer.program },
    { label: t("company.offer.fields.included"), items: props.offer.included },
    { label: t("company.offer.fields.excluded"), items: props.offer.excluded },
  ].filter((b) => b.items.length)
);
</script>
