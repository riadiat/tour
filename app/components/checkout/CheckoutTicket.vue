<template>
  <!-- The booking ticket. Deep-teal header carries the booking code, a QR block
       the guide scans at the meeting point, a labelled detail list, and a PDF
       download CTA — all from GET tours/bookings/{code}. The QR block is left
       out until a QR renderer draws `ticket.qr_value` (a generic icon there
       would look scannable and isn't). -->
  <div class="overflow-hidden rounded-card border border-border bg-surface shadow-card">
    <!-- Header: code on a cinematic deep-teal wash. -->
    <div class="flex flex-col items-center gap-1 bg-primary-darkest p-5 text-center">
      <span class="text-sm text-white/70">{{ t("checkout.confirmed.ticket.label") }}</span>
      <span class="text-3xl font-bold tracking-[0.2em] text-white">{{ code }}</span>
    </div>

    <!-- Labelled detail rows: label leads (start), value trails (end). -->
    <dl class="flex flex-col gap-3 border-t border-border p-5 text-sm">
      <div v-for="row in rows" :key="row.label" class="flex items-center justify-between gap-3">
        <dt class="text-fg-muted">{{ row.label }}</dt>
        <dd class="font-semibold text-fg">{{ row.value }}</dd>
      </div>

      <!-- The PDF exists only for a confirmed booking (`ticket` is null otherwise). -->
      <button
        v-if="booking.ticket"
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
import { mdiTrayArrowDown } from "@mdi/js";
import type { BookingDetail } from "~/composables/useBooking";

const props = defineProps<{ booking: BookingDetail }>();

const { t, locale } = useI18n();
const { downloadTicket } = useBooking();

const code = computed(() => props.booking.code);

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

// {label, value} rows from the booking.
const rows = computed(() => {
  const b = props.booking;
  const cur = b.price.currency || "SAR";
  const money = `${(Number(b.price.total) || 0).toLocaleString("en-US")} ${cur}`;
  return [
    { label: t("checkout.confirmed.ticket.tour_label"), value: b.tour.title },
    { label: t("checkout.confirmed.ticket.date_label"), value: formatWhen(b.starts_at ?? b.trip_date) },
    { label: t("checkout.confirmed.ticket.guests_label"), value: String(b.participants.total) },
    { label: t("checkout.confirmed.ticket.paid_label"), value: money },
  ].filter((r) => r.value);
});

const downloading = ref(false);
async function onDownload() {
  if (downloading.value) return;
  downloading.value = true;
  try {
    await downloadTicket(props.booking.code);
  } finally {
    downloading.value = false;
  }
}
</script>
