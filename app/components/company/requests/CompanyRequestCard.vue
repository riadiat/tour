<template>
  <article
    class="flex flex-col gap-4 rounded-card border border-border bg-surface p-4 transition hover:shadow-card md:flex-row md:items-center md:gap-6 md:p-5"
  >
    <!-- Request details (start edge) -->
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <h3 class="text-base font-bold text-fg md:text-lg">{{ request.title }}</h3>
        <span class="text-xs text-fg-subtle" dir="ltr">#{{ request.ref }}</span>
        <CompanyStatusBadge :label="t(`company.requests.status.${request.status}`)" :tone="statusTone" />
      </div>

      <p class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg">
        <span class="inline-flex items-center gap-1.5">
          <AppIcon :path="mdiCalendarBlankOutline" :size="15" class="text-fg-subtle" />
          {{ request.dates }}
        </span>
        <span class="text-fg-subtle" aria-hidden="true">·</span>
        <span class="inline-flex items-center gap-1.5">
          <AppIcon :path="mdiCashMultiple" :size="15" class="text-fg-subtle" />
          {{ request.budget }}
        </span>
      </p>

      <p class="mt-1.5 inline-flex items-center gap-1.5 text-[13px] text-fg-muted">
        <AppIcon :path="mdiRoomServiceOutline" :size="15" class="text-fg-subtle" />
        {{ request.services }}
      </p>
    </div>

    <!-- Urgency + fit -->
    <div class="flex items-center gap-3 md:w-40 md:flex-col md:gap-1.5">
      <span
        v-if="request.status === 'new'"
        class="text-sm font-medium"
        :class="request.hoursLeft <= URGENT_HOURS ? 'text-danger' : 'text-accent-deep'"
      >
        {{ t("company.requests.hours_left", { count: request.hoursLeft }) }}
      </span>
      <CompanyStatusBadge tone="success" :label="t('company.requests.match', { value: request.match })" />
    </div>

    <!-- Actions (end edge) -->
    <div class="flex gap-2.5 max-md:[&>*]:flex-1">
      <CompanyButton v-if="request.status === 'new'" :to="offerTo">
        {{ t("company.requests.send_offer") }}
      </CompanyButton>
      <CompanyButton variant="outline" :to="offerTo">{{ t("company.requests.details") }}</CompanyButton>
    </div>
  </article>
</template>

<script setup lang="ts">
import { mdiCalendarBlankOutline, mdiCashMultiple, mdiRoomServiceOutline } from "@mdi/js";
import type { BadgeTone, CustomerRequest, RequestStatus } from "~/types/company";

// One matched customer request in the requests inbox.
const props = defineProps<{
  request: CustomerRequest;
  /** Offer builder route for this request. */
  offerTo: string;
}>();

/** At or below this many hours left, the countdown turns red. */
const URGENT_HOURS = 12;

const STATUS_TONES: Record<RequestStatus, BadgeTone> = {
  new: "accent",
  offered: "info",
  accepted: "success",
  closed: "neutral",
};

const { t } = useI18n();
const statusTone = computed(() => STATUS_TONES[props.request.status]);
</script>
