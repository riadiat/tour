<template>
  <!-- The booking ticket. Deep-teal header carries the booking code, a QR block
       the guide scans at the meeting point, a labelled detail list, the PDF
       download and (when the API sends the passes) wallet buttons — all from
       GET tours/bookings/{code}. The QR appears only once the booking is
       confirmed (`ticket` is null before that). -->
  <div class="overflow-hidden rounded-panel border border-border bg-surface">
    <!-- Header: code on a cinematic deep-teal wash. -->
    <div class="flex flex-col items-center gap-1 bg-primary-darkest p-5 text-center">
      <span class="text-meta text-primary-light">{{ t("checkout.confirmed.ticket.label") }}</span>
      <span class="text-3xl font-bold text-white" dir="ltr">{{ code }}</span>
    </div>

    <!-- QR the guide scans at the meeting point. -->
    <div v-if="qr" class="flex flex-col items-center gap-2 p-5">
      <div class="rounded-xl border border-border bg-white p-2.5">
        <svg
          :viewBox="`0 0 ${qr.size} ${qr.size}`"
          width="150"
          height="150"
          shape-rendering="crispEdges"
          class="text-primary-darkest"
          role="img"
          :aria-label="t('checkout.confirmed.ticket.qr_alt', { code })"
        >
          <path :d="qr.path" fill="currentColor" />
        </svg>
      </div>
      <p class="text-xs text-fg-muted">{{ t("checkout.confirmed.ticket.qr_caption") }}</p>
    </div>

    <!-- Labelled detail rows: label leads (start), value trails (end). -->
    <div class="flex flex-col gap-2 p-5" :class="{ 'border-t border-border': !qr }">
      <dl class="flex flex-col gap-2 text-sm">
        <div v-for="row in rows" :key="row.label" class="flex items-center justify-between gap-3">
          <dt class="shrink-0 text-fg-muted">{{ row.label }}</dt>
          <dd class="text-end font-semibold text-fg">{{ row.value }}</dd>
        </div>
      </dl>

      <!-- The PDF exists only for a confirmed booking (`ticket` is null otherwise). -->
      <button
        v-if="booking.ticket"
        type="button"
        :disabled="downloading"
        class="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-primary bg-surface px-5 py-[11px] text-sm font-semibold text-primary-deep transition hover:bg-primary/5 disabled:opacity-60"
        @click="onDownload"
      >
        <AppIcon :path="mdiTrayArrowDown" :size="18" />
        {{ t("checkout.confirmed.ticket.download") }}
      </button>

      <!-- Wallet passes, when the API provides them. -->
      <div v-if="appleWallet || googleWallet" class="flex gap-2">
        <a
          v-if="appleWallet"
          :href="appleWallet"
          target="_blank"
          rel="noopener"
          class="flex flex-1 items-center justify-center gap-1.5 rounded-tile bg-black py-2.5 text-meta font-semibold text-white transition hover:bg-black/85"
        >
          <AppIcon :path="mdiApple" :size="16" />
          Apple Wallet
        </a>
        <a
          v-if="googleWallet"
          :href="googleWallet"
          target="_blank"
          rel="noopener"
          class="flex flex-1 items-center justify-center gap-1.5 rounded-tile bg-black py-2.5 text-meta font-semibold text-white transition hover:bg-black/85"
        >
          <AppIcon :path="mdiGoogle" :size="16" />
          Google Wallet
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiApple, mdiGoogle, mdiTrayArrowDown } from "@mdi/js";
import { encode } from "uqr";
import type { BookingDetail } from "~/composables/useBooking";

const props = defineProps<{ booking: BookingDetail }>();

const { t, locale } = useI18n();
const { downloadTicket } = useBooking();

const code = computed(() => props.booking.code);

// QR matrix → one SVG path (a 1×1 square per dark module), drawn in the
// brand's deep teal. Rendered on the server too, so it's there on first paint.
const qr = computed(() => {
  const value = props.booking.ticket?.qr_value;
  if (!value) return null;
  const { data, size } = encode(value, { border: 0, ecc: "M" });
  let path = "";
  data.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) path += `M${x} ${y}h1v1h-1z`;
    })
  );
  return { size, path };
});

const appleWallet = computed(() => props.booking.ticket?.apple_wallet_url ?? null);
const googleWallet = computed(() => props.booking.ticket?.google_wallet_url ?? null);

// "السبت 12 ديسمبر · 9:00 ص" — the time only when the booking carries one.
function formatWhen(startsAt?: string | null, tripDate?: string | null) {
  const day = formatDisplayDate(startsAt ?? tripDate, locale.value, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  if (!startsAt) return day;
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return day;
  const time = formatDisplayDate(d, locale.value, { hour: "numeric", minute: "2-digit" });
  return `${day} · ${time}`;
}

// "2 بالغين + 1 طفل".
const guests = computed(() => {
  const p = props.booking.participants;
  const parts = [t("checkout.confirmed.ticket.adults", { count: p.adults }, p.adults)];
  if (p.children > 0) {
    parts.push(t("checkout.confirmed.ticket.children", { count: p.children }, p.children));
  }
  return parts.join(" + ");
});

// "1,000 ر.س · Apple Pay".
const paid = computed(() => {
  const b = props.booking;
  const amount = formatMoney(b.price.total, t("tours.currency"));
  const method = b.payment?.method?.label;
  return method ? `${amount} · ${method}` : amount;
});

const rows = computed(() => {
  const b = props.booking;
  return [
    { label: t("checkout.confirmed.ticket.tour_label"), value: b.tour.title },
    { label: t("checkout.confirmed.ticket.date_label"), value: formatWhen(b.starts_at, b.trip_date) },
    { label: t("checkout.confirmed.ticket.guests_label"), value: guests.value },
    {
      // Not "paid" until the gateway confirms it.
      label: t(
        b.status?.value === "pending_payment"
          ? "checkout.confirmed.ticket.amount_label"
          : "checkout.confirmed.ticket.paid_label"
      ),
      value: paid.value,
    },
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
