<template>
  <!-- One custom trip (the booking an accepted offer created). -->
  <article class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5 text-start shadow-card sm:p-6">
    <header class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0">
        <component
          :is="detailTo ? NuxtLink : 'h3'"
          :to="detailTo"
          class="text-lg font-bold text-fg"
          :class="detailTo && 'transition hover:text-primary-deep'"
        >
          {{ booking.title }}
        </component>
        <p class="mt-1 text-xs text-fg-muted">
          <bdi dir="ltr">{{ booking.code }}</bdi>
          <template v-if="booking.requestCode">
            · {{ t("cycle.from_request") }} <bdi dir="ltr">{{ booking.requestCode }}</bdi>
          </template>
        </p>
      </div>
      <CompanyStatusBadge :label="booking.statusLabel" :tone="booking.statusTone" />
    </header>

    <!-- What happens next, by status. -->
    <p v-if="stepNote" class="rounded-xl bg-primary/5 px-4 py-3 text-sm text-fg" role="status">{{ stepNote }}</p>

    <CompanyKeyValueList :rows="rows" />

    <div v-if="booking.program.length">
      <p class="mb-2 text-sm font-semibold text-fg">{{ t("guide.offer.stops") }}</p>
      <ol class="flex flex-col gap-1.5">
        <li v-for="(s, i) in booking.program" :key="i" class="flex gap-3 text-sm">
          <bdi v-if="s.time" dir="ltr" class="w-12 shrink-0 font-semibold text-primary-deep">{{ s.time }}</bdi>
          <span class="text-fg">{{ s.title }}</span>
        </li>
      </ol>
    </div>

    <!-- Customer: cancel while still awaiting the deposit. -->
    <div v-if="cancel && booking.canCancel" class="flex flex-col gap-3 border-t border-border pt-4">
      <template v-if="confirming">
        <label class="flex flex-col gap-1.5 text-sm">
          <span class="font-medium text-fg">{{ t("cycle.cancel_reason") }}</span>
          <textarea
            v-model="reason"
            rows="2"
            maxlength="500"
            class="rounded-tile border border-border bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary focus:shadow-focus-teal"
          />
        </label>
        <div class="flex flex-wrap gap-2">
          <CompanyButton variant="danger" size="sm" :disabled="busy" @click="onCancel">
            {{ busy ? t("cycle.cancelling") : t("cycle.cancel_confirm") }}
          </CompanyButton>
          <CompanyButton variant="ghost" size="sm" :disabled="busy" @click="confirming = false">
            {{ t("cycle.keep") }}
          </CompanyButton>
        </div>
      </template>
      <CompanyButton v-else variant="outline" size="sm" class="self-start" @click="confirming = true">
        {{ t("cycle.cancel") }}
      </CompanyButton>
      <p v-if="error" class="text-sm font-semibold text-danger-deep" role="alert">{{ error }}</p>
    </div>
  </article>
</template>

<script setup lang="ts">
import { NuxtLink } from "#components";
import type { KeyValueRow } from "~/components/company/CompanyKeyValueList.vue";
import type { CustomBookingView } from "~/composables/useOfferCycle";

const props = defineProps<{
  booking: CustomBookingView;
  /** `provider` (guide / company) or `customer`. */
  viewer: "provider" | "customer";
  /** Detail page link, when shown in a list. */
  detailTo?: string;
  /** Customer cancel (throws the API error). */
  cancel?: (code: string, reason: string) => Promise<void>;
}>();

const { t } = useI18n();

const rows = computed<KeyValueRow[]>(() => {
  const b = props.booking;
  const provider = props.viewer === "customer";
  return [
    { label: t("cycle.f.city"), value: b.city },
    { label: t("cycle.f.dates"), value: b.dates },
    { label: t("cycle.f.travelers"), value: b.party },
    { label: t("cycle.f.meeting_point"), value: b.meetingPoint },
    { label: t(provider ? "cycle.f.provider" : "cycle.f.customer"), value: provider ? b.providerName : b.customerName },
    { label: t("cycle.f.phone"), value: provider ? "" : b.customerPhone },
    { label: t("guide.offer.price"), value: b.price },
    { label: t("company.offer.fields.child_price"), value: b.childPrice },
    { label: t("cycle.f.deposit"), value: b.deposit },
    { label: t("cycle.f.deposit_paid_at"), value: b.depositPaidAt },
    { label: t("company.offer.total"), value: b.total, total: true },
  ].filter((r) => r.value);
});

const stepNote = computed(() => {
  const s = props.booking.status;
  if (!["awaiting_deposit", "confirmed"].includes(s)) return "";
  return t(`cycle.next.${props.viewer}.${s}`);
});

const confirming = ref(false);
const reason = ref("");
const busy = ref(false);
const error = ref("");

async function onCancel() {
  if (!props.cancel || busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await props.cancel(props.booking.code, reason.value);
    confirming.value = false;
  } catch (err) {
    const { reason: why, message } = parseAuthError(err);
    error.value = why === "invalid_status" ? t("cycle.errors.cannot_cancel") : message || t("profile.action_error");
  } finally {
    busy.value = false;
  }
}
</script>
