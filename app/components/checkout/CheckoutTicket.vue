<template>
  <!-- The booking ticket. Deep-teal header carries the booking code, a QR block
       the guide scans at the meeting point, a labelled detail list, and a PDF
       download CTA. Sample values live in i18n (see `checkout.confirmed.ticket`)
       — swap for real booking data when wiring the backend. -->
  <div class="overflow-hidden rounded-card border border-border bg-surface shadow-card">
    <!-- Header: code on a cinematic deep-teal wash. -->
    <div class="flex flex-col items-center gap-1 bg-primary-darkest p-5 text-center">
      <span class="text-sm text-white/70">{{ t("checkout.confirmed.ticket.label") }}</span>
      <span class="text-3xl font-bold tracking-[0.2em] text-white">{{ code }}</span>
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
        <dt class="text-fg-muted">{{ row.label }}</dt>
        <dd class="font-semibold text-fg">{{ row.value }}</dd>
      </div>

      <button
        type="button"
        :disabled="downloading"
        class="mt-2 flex w-full items-center justify-center gap-2 rounded-control border border-primary py-3 text-sm font-semibold text-primary-deep transition hover:bg-primary/5 disabled:opacity-60"
        @click="onDownload"
      >
        <AppIcon :path="mdiTrayArrowDown" :size="18" />
        {{ t("checkout.confirmed.ticket.download") }}
      </button>
    </dl>
  </div>
</template>

<script setup lang="ts">
import { mdiQrcode, mdiTrayArrowDown } from "@mdi/js";
import type { BookingDetail } from "~/composables/useBooking";

const props = defineProps<{ booking?: BookingDetail | null }>();

const { t, locale } = useI18n();
const { downloadTicket } = useBooking();

const code = computed(() => props.booking?.code ?? t("checkout.confirmed.ticket.code"));

function formatWhen(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const loc = locale.value === "en" ? "en-US" : "ar-SA";
  return new Intl.DateTimeFormat(loc, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

// Resolved {label, value} rows: real booking when present, else the i18n sample.
const rows = computed(() => {
  const b = props.booking;
  if (!b) {
    return [
      { label: t("checkout.confirmed.ticket.tour_label"), value: t("checkout.confirmed.ticket.tour_value") },
      { label: t("checkout.confirmed.ticket.date_label"), value: t("checkout.confirmed.ticket.date_value") },
      { label: t("checkout.confirmed.ticket.guests_label"), value: t("checkout.confirmed.ticket.guests_value") },
      { label: t("checkout.confirmed.ticket.paid_label"), value: t("checkout.confirmed.ticket.paid_value") },
    ];
  }
  const cur = b.price.currency || "SAR";
  const money = `${(Number(b.price.total) || 0).toLocaleString("en-US")} ${cur}`;
  return [
    { label: t("checkout.confirmed.ticket.tour_label"), value: b.tour.title },
    { label: t("checkout.confirmed.ticket.date_label"), value: formatWhen(b.starts_at ?? b.trip_date) },
    { label: t("checkout.confirmed.ticket.guests_label"), value: String(b.participants.total) },
    { label: t("checkout.confirmed.ticket.paid_label"), value: money },
  ];
});

const downloading = ref(false);
async function onDownload() {
  if (!props.booking?.code || downloading.value) return;
  downloading.value = true;
  try {
    await downloadTicket(props.booking.code);
  } finally {
    downloading.value = false;
  }
}
</script>
