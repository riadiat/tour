<template>
  <!-- The booking ticket. Deep-teal header carries the booking code, a QR block
       the guide scans at the meeting point, a labelled detail list, and a PDF
       download CTA. Sample values live in i18n (see `checkout.confirmed.ticket`)
       — swap for real booking data when wiring the backend. -->
  <div class="overflow-hidden rounded-card border border-border bg-surface shadow-card">
    <!-- Header: code on a cinematic deep-teal wash. -->
    <div class="flex flex-col items-center gap-1 bg-primary-darkest p-5 text-center">
      <span class="text-sm text-white/70">{{ t("checkout.confirmed.ticket.label") }}</span>
      <span class="text-3xl font-bold tracking-[0.2em] text-white">
        {{ t("checkout.confirmed.ticket.code") }}
      </span>
    </div>

    <!-- QR + caption. -->
    <div class="flex flex-col items-center gap-3 p-5">
      <div
        class="flex h-[170px] w-[170px] items-center justify-center rounded-surface border border-border text-primary-darkest"
      >
        <AppIcon :path="mdiQrcode" :size="140" />
      </div>
      <p class="text-xs text-fg-muted">{{ t("checkout.confirmed.ticket.qr_caption") }}</p>
    </div>

    <!-- Labelled detail rows: label leads (start), value trails (end). -->
    <dl class="flex flex-col gap-3 border-t border-border p-5 text-sm">
      <div v-for="row in rows" :key="row.label" class="flex items-center justify-between gap-3">
        <dt class="text-fg-muted">{{ t(row.label) }}</dt>
        <dd class="font-semibold text-fg">{{ t(row.value) }}</dd>
      </div>

      <button
        type="button"
        class="mt-2 flex w-full items-center justify-center gap-2 rounded-control border border-primary py-3 text-sm font-semibold text-primary-deep transition hover:bg-primary/5"
      >
        <AppIcon :path="mdiTrayArrowDown" :size="18" />
        {{ t("checkout.confirmed.ticket.download") }}
      </button>
    </dl>
  </div>
</template>

<script setup lang="ts">
import { mdiQrcode, mdiTrayArrowDown } from "@mdi/js";

const { t } = useI18n();

const rows = [
  { label: "checkout.confirmed.ticket.tour_label", value: "checkout.confirmed.ticket.tour_value" },
  { label: "checkout.confirmed.ticket.date_label", value: "checkout.confirmed.ticket.date_value" },
  {
    label: "checkout.confirmed.ticket.guests_label",
    value: "checkout.confirmed.ticket.guests_value",
  },
  { label: "checkout.confirmed.ticket.paid_label", value: "checkout.confirmed.ticket.paid_value" },
] as const;
</script>
