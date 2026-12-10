<template>
  <section class="flex flex-col gap-4 rounded-panel border border-border bg-surface p-5 sm:p-6">
    <h2 class="text-xl font-bold text-primary-darkest">{{ t("profile.payments_title") }}</h2>

    <p v-if="loading" class="text-sm text-fg-muted">{{ t("profile.loading") }}</p>
    <p v-else-if="loadFailed" class="text-sm text-fg-muted" role="status">
      {{ t("profile.payments_load_error") }}
    </p>
    <p v-else-if="!payments.length" class="text-sm text-fg-muted">{{ t("profile.payments_empty") }}</p>

    <ul v-else class="flex flex-col divide-y divide-border">
      <li
        v-for="p in payments"
        :key="p.id"
        class="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="flex min-w-0 flex-col gap-1 text-start">
          <p class="truncate text-ui font-semibold text-fg">{{ p.title || p.bookingCode }}</p>
          <p class="text-meta text-fg-muted">
            <span dir="ltr">{{ p.bookingCode }}</span>
            <template v-if="p.date"> · {{ formatDisplayDate(p.date, locale) }}</template>
            <template v-if="p.method"> · {{ p.method }}</template>
          </p>
        </div>

        <div class="flex shrink-0 flex-wrap items-center gap-2.5">
          <span v-if="p.amount != null" class="text-ui font-bold text-primary-darkest">{{ sar(p.amount) }}</span>
          <span
            v-if="p.status"
            class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            :class="tone(p.statusValue)"
          >
            {{ p.status }}
          </span>
          <span v-if="p.refundAmount" class="text-xs text-fg-muted">
            {{ t("profile.payments_refunded", { amount: sar(p.refundAmount) }) }}
          </span>
          <button
            v-if="p.hasInvoice && p.bookingCode"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-control border border-primary px-3 py-1.5 text-xs font-semibold text-primary-deep transition hover:bg-primary/5 disabled:cursor-wait disabled:opacity-60"
            :disabled="downloading === p.id"
            :aria-busy="downloading === p.id || undefined"
            @click="onInvoice(p)"
          >
            <AppIcon :path="mdiDownload" :size="14" />
            {{ t("profile.invoice") }}
          </button>
        </div>
      </li>
    </ul>

    <p v-if="invoiceError" class="text-meta font-semibold text-danger-deep" role="alert">{{ invoiceError }}</p>
  </section>
</template>

<script setup lang="ts">
import { mdiDownload } from "@mdi/js";
import type { MyPayment } from "~/composables/useMyPayments";

// "المدفوعات والفواتير": GET tours/my/payments + the invoice PDF per booking
// (see useMyPayments). Rows without an invoice get no download button.
const { t, locale } = useI18n();
const { sar } = useMoney();
const { payments, loading, loadFailed, downloadInvoice } = useMyPayments();

const downloading = ref<string | null>(null);
const invoiceError = ref<string | null>(null);

function tone(value: string) {
  if (value === "paid" || value === "confirmed" || value === "completed") return "bg-success/10 text-success-deep";
  if (value === "refunded" || value === "cancelled" || value === "failed") return "bg-fg-muted/10 text-fg-muted";
  return "bg-accent/10 text-accent-deep";
}

async function onInvoice(p: MyPayment) {
  invoiceError.value = null;
  downloading.value = p.id;
  try {
    await downloadInvoice(p);
  } catch (e) {
    invoiceError.value = parseAuthError(e).message ?? t("profile.invoice_error");
  } finally {
    downloading.value = null;
  }
}
</script>
