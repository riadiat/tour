<template>
  <div class="rounded-card border border-border bg-surface p-5 shadow-card">
    <!-- Header: price block on the start edge, scarcity badge on the end. -->
    <div class="flex items-start justify-between gap-3">
      <div class="text-start">
        <span class="text-xs text-fg-muted">{{ t("tours.detail.starts_from") }}</span>
        <p class="mt-0.5 flex items-baseline gap-1.5">
          <span class="text-2xl font-bold text-fg">{{ priceLabel }}</span>
          <span class="text-sm text-fg-muted">/ {{ t("tours.per_person") }}</span>
        </p>
      </div>
      <span
        v-if="seatsBadge"
        class="shrink-0 rounded-surface bg-accent/10 px-2.5 py-1 text-xs font-bold text-accent-deep"
      >
        {{ seatsBadge }}
      </span>
    </div>

    <!-- Date picker -->
    <template v-if="dates.length">
      <p class="mt-5 text-sm font-bold text-fg">{{ t("tours.detail.choose_date") }}</p>
      <!-- Checkout sent the visitor back: its departure was missing / unknown. -->
      <p v-if="mustPickDate" role="alert" class="mt-1 text-xs font-semibold text-accent-deep">
        {{ t("tours.detail.pick_date_again") }}
      </p>
      <div class="mt-2.5 flex flex-col gap-2.5">
        <button
          v-for="d in dates"
          :key="d.id"
          type="button"
          class="flex items-center justify-between gap-3 rounded-control border px-4 py-3 text-start transition"
          :class="
            selectedDate === d.id
              ? 'border-primary bg-primary/5 ring-1 ring-primary'
              : 'border-border hover:border-primary/40'
          "
          @click="selectedDate = d.id"
        >
          <span class="text-sm font-semibold text-fg">{{ d.label }}</span>
          <span
            class="text-xs font-semibold"
            :class="d.scarce ? 'text-accent-deep' : 'text-fg-muted'"
            >{{ d.seats }}</span
          >
        </button>
      </div>
    </template>

    <!-- Travellers stepper -->
    <div class="mt-5 flex items-center justify-between gap-3">
      <span class="text-sm font-bold text-fg">{{ t("tours.detail.travelers") }}</span>
      <!-- Spinbutton: arrow keys / Home / End work on the value, and screen
           readers announce it (aria-valuetext) on every change. -->
      <div
        role="group"
        :aria-label="t('tours.detail.travelers')"
        class="flex items-center gap-3"
      >
        <button
          type="button"
          class="step-btn"
          :disabled="travelers <= 1"
          :aria-label="t('tours.detail.travelers_decrease')"
          @click="setTravelers(travelers - 1)"
        >
          <AppIcon :path="mdiMinus" :size="16" />
        </button>
        <span
          role="spinbutton"
          tabindex="0"
          :aria-label="t('tours.detail.travelers')"
          :aria-valuenow="travelers"
          :aria-valuemin="1"
          :aria-valuemax="maxTravelers"
          :aria-valuetext="travelersText"
          class="w-6 rounded text-center text-sm font-bold text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          @keydown="onStepperKey"
          >{{ travelers }}</span
        >
        <button
          type="button"
          class="step-btn"
          :disabled="travelers >= maxTravelers"
          :aria-label="t('tours.detail.travelers_increase')"
          @click="setTravelers(travelers + 1)"
        >
          <AppIcon :path="mdiPlus" :size="16" />
        </button>
      </div>
    </div>
    <!-- Polite live region: announces the new count after a +/− press. -->
    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ travelersText }}</p>
    <p v-if="atSeatLimit" class="mt-2 text-xs font-semibold text-accent-deep">
      {{ t("tours.detail.seat_limit", { count: maxTravelers }, maxTravelers) }}
    </p>

    <hr class="my-4 border-border" />

    <!-- Totals -->
    <div class="flex items-center justify-between text-sm text-fg-muted">
      <span>{{ travelers }} × {{ priceLabel }}</span>
      <span>{{ subtotalLabel }}</span>
    </div>
    <div class="mt-2 flex items-center justify-between">
      <span class="text-sm font-bold text-fg">{{ t("tours.detail.total") }}</span>
      <span class="text-lg font-bold text-fg">{{ subtotalLabel }}</span>
    </div>

    <!-- CTAs -->
    <button
      type="button"
      :disabled="!canBook"
      class="mt-4 w-full rounded-control bg-primary py-3.5 text-sm font-bold text-white transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary"
      @click="goToCheckout"
    >
      {{ t("tours.detail.book_now") }}
    </button>
    <button
      type="button"
      class="mt-2.5 w-full rounded-control border border-primary py-3 text-sm font-bold text-primary transition hover:bg-primary/5"
    >
      {{ t("tours.detail.request_quote") }}
    </button>

    <!-- Trust points -->
    <ul class="mt-4 flex flex-col gap-2.5">
      <li
        v-for="(point, i) in trustPoints"
        :key="i"
        class="flex items-center gap-2 text-xs text-fg-muted"
      >
        <AppIcon :path="mdiCheck" :size="16" class="shrink-0 text-success" />
        <span>{{ point }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { mdiMinus, mdiPlus, mdiCheck } from "@mdi/js";
import type { TourDateOption } from "~/composables/useTourDetail";

const props = defineProps<{
  /** Tour id — carried to /checkout so it can quote & book. */
  id: string;
  price: number;
  dates: TourDateOption[];
  /** Shown as the header scarcity badge, e.g. "6 seats left". */
  seatsBadge: string;
  /** From the tour's `cancellation_policy`; null hides the free-cancellation line. */
  freeCancellationDays?: number | null;
}>();

const { t } = useI18n();
const localePath = useLocalePath();

// Upper bound of the quote / booking API (`adults` 1–50) for dates with no seat limit.
const API_MAX_TRAVELERS = 50;

// Preselect from `?departure=` when checkout sent the visitor back to change
// the date, else the first date that still has seats.
const route = useRoute();
const initialDate =
  props.dates.find((d) => d.departure === route.query.departure) ??
  props.dates.find((d) => d.remaining == null || d.remaining > 0) ??
  props.dates[0];
const selectedDate = ref(initialDate?.id ?? "");
const mustPickDate = computed(() => route.query.pick_date === "1");
const selected = computed(() => props.dates.find((d) => d.id === selectedDate.value) ?? null);

// The stepper can't exceed the chosen date's remaining seats (re-capped when
// the date changes). The API re-checks this on quote and on booking.
const maxTravelers = computed(() => {
  const left = selected.value?.remaining;
  return left == null ? API_MAX_TRAVELERS : Math.min(left, API_MAX_TRAVELERS);
});
const travelers = ref(Math.max(1, Math.min(2, maxTravelers.value)));
watch(maxTravelers, (max) => {
  if (travelers.value > max) travelers.value = Math.max(1, max);
});
const atSeatLimit = computed(
  () => selected.value?.remaining != null && maxTravelers.value > 0 && travelers.value >= maxTravelers.value
);

function setTravelers(n: number) {
  travelers.value = Math.max(1, Math.min(maxTravelers.value, n));
}
function onStepperKey(e: KeyboardEvent) {
  const next: Record<string, number> = {
    ArrowUp: travelers.value + 1,
    ArrowRight: travelers.value + 1,
    ArrowDown: travelers.value - 1,
    ArrowLeft: travelers.value - 1,
    Home: 1,
    End: maxTravelers.value,
  };
  if (!(e.key in next)) return;
  e.preventDefault();
  setTravelers(next[e.key]!);
}
const travelersText = computed(() =>
  t("tours.detail.travelers_count", { count: travelers.value }, travelers.value)
);

// A sold-out date (or no date at all) can't be booked.
const canBook = computed(() => !!selected.value && maxTravelers.value > 0);

// "Book now" carries the tour, the chosen departure and party size to
// checkout, which validates them, quotes and creates the booking there.
function goToCheckout() {
  if (!canBook.value || !selected.value) return;
  navigateTo(
    localePath({
      path: "/checkout",
      query: { tour: props.id, departure: selected.value.departure, adults: travelers.value },
    })
  );
}

const currency = computed(() => t("tours.currency"));
const fmt = (n: number) => `${n.toLocaleString("en-US")} ${currency.value}`;

const priceLabel = computed(() => fmt(props.price));
const subtotalLabel = computed(() => fmt(props.price * travelers.value));

const trustPoints = computed(() => {
  const days = props.freeCancellationDays;
  return [
    ...(days && days > 0 ? [t("tours.detail.trust1", { days: t("legal.refund.days", { count: days }, days) })] : []),
    t("tours.detail.trust2"),
    t("tours.detail.trust3"),
  ];
});
</script>

<style scoped>
.step-btn {
  @apply inline-flex h-11 w-11 items-center md:h-9 md:w-9 justify-center rounded-control border border-border text-fg transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg;
}
</style>
