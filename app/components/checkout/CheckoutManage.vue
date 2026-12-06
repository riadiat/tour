<template>
  <!-- "Change or cancel" card on the booking page. Live states:
       pending payment → "complete payment" (POST tours/bookings/{code}/pay),
       cancellable     → two-step cancel (POST tours/bookings/{code}/cancel),
       cancelled       → refund summary. -->
  <div id="booking-cancel" class="scroll-mt-24 rounded-card bg-surface-muted p-6">
    <!-- Pending payment -->
    <div v-if="isPending" class="mb-5 flex flex-col gap-3 border-b border-border pb-5">
      <p class="font-semibold text-fg">{{ t("checkout.confirmed.pay.title") }}</p>
      <p class="text-sm text-fg-muted">
        {{
          heldUntil
            ? t("checkout.confirmed.pay.detail_until", { time: heldUntil })
            : t("checkout.confirmed.pay.detail")
        }}
      </p>
      <button
        type="button"
        :disabled="paying"
        class="w-fit rounded-control bg-accent px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-105 disabled:opacity-60"
        @click="onPay"
      >
        {{ t("checkout.confirmed.pay.cta") }}
      </button>
    </div>

    <!-- Cancelled -->
    <template v-if="isCancelled">
      <p class="font-semibold text-fg">{{ t("checkout.confirmed.cancel.cancelled") }}</p>
      <p v-if="c?.refund_amount != null" class="mt-1 text-sm text-fg-muted">
        {{ t("checkout.confirmed.cancel.refund_amount", { amount: money(c.refund_amount) }) }}
        <span v-if="c.refunded_at"> · {{ t("checkout.confirmed.cancel.refunded") }}</span>
      </p>
    </template>

    <!-- Default / cancellable -->
    <template v-else>
      <p class="font-semibold text-fg">{{ t("checkout.confirmed.cancel.title") }}</p>
      <p v-if="detail" class="mt-1 text-sm text-fg-muted">{{ detail }}</p>

      <template v-if="c?.can_cancel">
        <div v-if="confirming" class="mt-4 flex flex-col gap-3">
          <p v-if="c.refund_if_cancelled_now != null" class="text-sm font-semibold text-fg">
            {{ t("checkout.confirmed.cancel.refund_now", { amount: money(c.refund_if_cancelled_now) }) }}
          </p>
          <textarea
            v-model="reason"
            maxlength="500"
            rows="2"
            :placeholder="t('checkout.confirmed.cancel.reason_placeholder')"
            class="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
          />
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              :disabled="cancelling"
              class="rounded-control bg-accent px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-105 disabled:opacity-60"
              @click="onCancel"
            >
              {{ t("checkout.confirmed.cancel.confirm") }}
            </button>
            <button
              type="button"
              class="rounded-control border border-border px-5 py-2.5 text-sm font-semibold text-fg transition hover:bg-surface"
              @click="confirming = false"
            >
              {{ t("checkout.confirmed.cancel.keep") }}
            </button>
          </div>
        </div>
        <button
          v-else
          type="button"
          class="mt-4 rounded-control border border-accent px-5 py-2.5 text-sm font-semibold text-accent transition hover:bg-accent/5"
          @click="confirming = true"
        >
          {{ t("checkout.confirmed.cancel.cta") }}
        </button>
      </template>
    </template>

    <p v-if="error" role="alert" class="mt-3 text-sm text-accent">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import type { BookingDetail } from "~/composables/useBooking";

const props = defineProps<{ booking?: BookingDetail | null }>();
const emit = defineEmits<{ updated: [booking: BookingDetail] }>();

const { t, locale } = useI18n();
const { cancel, resumePayment } = useBooking();

const c = computed(() => props.booking?.cancellation ?? null);
const isPending = computed(() => props.booking?.status?.value === "pending_payment");
const isCancelled = computed(
  () => props.booking?.status?.value === "cancelled" || !!c.value?.cancelled_at
);

const money = (n: number) =>
  `${Number(n).toLocaleString("en-US")} ${props.booking?.price.currency || "SAR"}`;

function formatDate(iso?: string | null, withTime = false) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "ar-SA", {
    day: "numeric",
    month: "long",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(d);
}

const heldUntil = computed(() => formatDate(props.booking?.payment?.held_until, true));

const detail = computed(() => {
  const parts = [c.value?.policy?.label];
  if (c.value?.free_until) {
    parts.push(t("checkout.confirmed.cancel.free_until", { date: formatDate(c.value.free_until) }));
  }
  if (!c.value?.can_cancel) parts.push(t("checkout.confirmed.cancel.not_cancellable"));
  return parts.filter(Boolean).join(" · ");
});

const confirming = ref(false);
const reason = ref("");
const cancelling = ref(false);
const paying = ref(false);
const error = ref<string | null>(null);

async function onCancel() {
  if (!props.booking || cancelling.value) return;
  cancelling.value = true;
  error.value = null;
  try {
    const updated = await cancel(props.booking.code, reason.value.trim() || undefined);
    confirming.value = false;
    emit("updated", updated);
  } catch (e) {
    error.value = parseAuthError(e).message ?? t("checkout.confirmed.cancel.error");
  } finally {
    cancelling.value = false;
  }
}

async function onPay() {
  if (!props.booking || paying.value) return;
  paying.value = true;
  error.value = null;
  try {
    await resumePayment(props.booking.code);
  } catch (e) {
    error.value = parseAuthError(e).message ?? t("checkout.summary.pay_error");
  } finally {
    paying.value = false;
  }
}
</script>
