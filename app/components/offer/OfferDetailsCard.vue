<template>
  <!-- The provider's own sent offer (guide / company detail pages). -->
  <CompanySectionCard>
    <template #title>
      <div class="flex flex-wrap items-center gap-2">
        <h2 class="text-lg font-bold text-fg">{{ t("cycle.my_offer") }}</h2>
        <CompanyStatusBadge v-if="offer.progressLabel" :label="offer.progressLabel" :tone="offer.progressTone" />
      </div>
    </template>

    <div class="flex flex-col gap-5">
      <p v-if="note" class="rounded-xl bg-primary/5 px-4 py-3 text-sm text-fg">{{ note }}</p>

      <CompanyKeyValueList :rows="rows" />

      <div v-if="offer.stops.length">
        <p class="mb-2 text-sm font-semibold text-fg">{{ t("guide.offer.stops") }}</p>
        <ol class="flex flex-col gap-1.5">
          <li v-for="(s, i) in offer.stops" :key="i" class="flex gap-3 text-sm">
            <bdi v-if="s.time" dir="ltr" class="w-12 shrink-0 font-semibold text-primary-deep">{{ s.time }}</bdi>
            <span class="text-fg">{{ s.title }}</span>
          </li>
        </ol>
      </div>

      <div v-if="offer.included.length || offer.excluded.length" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div v-if="offer.included.length">
          <p class="mb-1.5 text-sm font-semibold text-fg">{{ t("company.offer.fields.included") }}</p>
          <ul class="list-inside list-disc text-sm text-fg-muted">
            <li v-for="x in offer.included" :key="x">{{ x }}</li>
          </ul>
        </div>
        <div v-if="offer.excluded.length">
          <p class="mb-1.5 text-sm font-semibold text-fg">{{ t("company.offer.fields.excluded") }}</p>
          <ul class="list-inside list-disc text-sm text-fg-muted">
            <li v-for="x in offer.excluded" :key="x">{{ x }}</li>
          </ul>
        </div>
      </div>

      <p v-if="offer.notes" class="whitespace-pre-line text-sm leading-6 text-fg-muted">{{ offer.notes }}</p>

      <div v-if="$slots.default" class="flex flex-wrap items-center gap-3">
        <slot />
      </div>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { KeyValueRow } from "~/components/company/CompanyKeyValueList.vue";
import type { OfferView } from "~/composables/useOfferCycle";

const props = defineProps<{
  offer: OfferView;
  /** One line above the figures ("the client accepted…"). */
  note?: string;
}>();

const { t } = useI18n();

const rows = computed<KeyValueRow[]>(() => {
  const o = props.offer;
  return [
    { label: t("guide.offer.price"), value: o.price },
    { label: t("company.offer.fields.child_price"), value: o.childPrice },
    { label: t("company.offer.total"), value: o.total },
    { label: t("guide.offer.duration"), value: o.duration },
    { label: t("company.offer.fields.free_cancellation_days"), value: o.cancellation },
    { label: t("company.offer.fields.valid_until"), value: o.validUntil },
  ].filter((r) => r.value);
});
</script>
