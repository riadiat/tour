<template>
  <div class="rounded-card border border-border bg-surface p-5 shadow-card md:p-6">
    <!-- Tour type: shared (per seat) or private (one price for the group).
         Shown only when the tour offers a private option. -->
    <div v-if="privateTour" class="mb-5 text-start">
      <p class="text-ui font-bold text-fg">{{ t("tours.detail.type_title") }}</p>
      <div
        role="radiogroup"
        :aria-label="t('tours.detail.type_title')"
        class="mt-2.5 flex gap-1 rounded-control border border-border bg-surface-muted p-1"
      >
        <button
          v-for="opt in typeOptions"
          :key="opt.value"
          type="button"
          role="radio"
          :aria-checked="type === opt.value"
          class="flex flex-1 flex-col items-center rounded-[9px] border px-2 py-2 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
          :class="
            type === opt.value
              ? 'border-primary bg-surface'
              : 'border-transparent hover:bg-surface/60'
          "
          @click="type = opt.value"
        >
          <span
            class="text-sm font-bold"
            :class="type === opt.value ? 'text-primary-deep' : 'text-fg'"
            >{{ opt.label }}</span
          >
          <span class="text-xs text-fg-muted">{{ opt.hint }}</span>
        </button>
      </div>
      <p class="mt-2.5 text-meta leading-relaxed text-fg-muted">{{ t("tours.detail.type_note") }}</p>
    </div>

    <!-- Header: price block on the start edge, scarcity badge on the end. -->
    <div class="flex items-center justify-between gap-3">
      <div class="text-start">
        <span class="text-sm text-fg-muted">{{ t("tours.detail.starts_from") }}</span>
        <p class="flex items-baseline gap-2">
          <span class="text-3xl font-bold text-fg md:text-[34px]">{{ priceLabel }}</span>
          <span class="text-ui text-fg-muted">/ {{ isPrivate ? t("tours.detail.per_group") : t("tours.per_person") }}</span>
        </p>
      </div>
      <span
        v-if="seatsBadge && !isPrivate"
        class="shrink-0 rounded-control bg-accent/10 px-3 py-1 text-meta font-semibold text-accent-deep"
      >
        {{ seatsBadge }}
      </span>
    </div>

    <!-- Date picker -->
    <template v-if="dates.length">
      <p class="mt-5 text-start text-ui font-bold text-fg">{{ t("tours.detail.choose_date") }}</p>
      <!-- Checkout sent the visitor back: its departure was missing / unknown. -->
      <p v-if="mustPickDate" role="alert" class="mt-1 text-xs font-semibold text-accent-deep">
        {{ t("tours.detail.pick_date_again") }}
      </p>
      <div class="mt-2.5 flex flex-col gap-2.5">
        <button
          v-for="d in dates"
          :key="d.id"
          type="button"
          class="flex items-center justify-between gap-3 rounded-control border-2 px-4 py-3 text-start transition"
          :class="
            selectedDate === d.id
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/40'
          "
          :aria-pressed="selectedDate === d.id"
          @click="selectedDate = d.id"
        >
          <span class="text-ui font-semibold text-fg">{{ d.label }}</span>
          <span
            v-if="!isPrivate"
            class="text-meta font-medium"
            :class="
              selectedDate === d.id
                ? 'text-primary-deep'
                : d.scarce
                  ? 'text-accent-deep'
                  : 'text-fg-muted'
            "
            >{{ d.seats }}</span
          >
        </button>
      </div>
    </template>

    <!-- Travellers stepper -->
    <div class="mt-5 flex items-center justify-between gap-3">
      <span class="text-ui font-semibold text-fg">{{ t("tours.detail.travelers") }}</span>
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
          class="w-6 rounded text-center text-lead font-bold text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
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
    <p v-if="atSeatLimit" class="mt-2 text-start text-xs font-semibold text-accent-deep">
      {{
        isPrivate
          ? t("tours.detail.private_limit", { count: maxTravelers })
          : t("tours.detail.seat_limit", { count: maxTravelers }, maxTravelers)
      }}
    </p>

    <hr class="my-4 border-border" />

    <!-- Totals: a private tour is one price for the group. -->
    <div class="flex items-center justify-between text-ui text-fg">
      <span v-if="isPrivate">{{ t("tours.detail.type_private") }} · {{ travelersText }}</span>
      <span v-else>{{ priceLabel }} × {{ travelers }}</span>
      <span>{{ fmt(tourTotal) }}</span>
    </div>
    <div v-if="giftsTotal > 0" class="mt-2 flex items-center justify-between text-ui text-fg">
      <span>{{ t("tours.detail.gifts_line", { count: gifts.length }) }}</span>
      <span>{{ fmt(giftsTotal) }}</span>
    </div>
    <div class="mt-3 flex items-center justify-between">
      <span class="text-base font-bold text-fg">{{ t("tours.detail.total") }}</span>
      <span class="text-xl font-bold text-fg">{{ fmt(tourTotal + giftsTotal) }}</span>
    </div>

    <!-- CTAs -->
    <button
      type="button"
      :disabled="!canBook"
      class="mt-5 w-full rounded-control bg-primary-fill py-3.5 text-lead font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary-fill"
      @click="goToCheckout"
    >
      {{ t("tours.detail.book_now") }}
    </button>
    <button
      type="button"
      class="mt-3 w-full rounded-control border border-primary py-3 text-ui font-semibold text-primary-deep transition hover:bg-primary/5"
    >
      {{ t("tours.detail.request_quote") }}
    </button>

    <!-- Trust points -->
    <ul class="mt-5 flex flex-col gap-3">
      <li
        v-for="(point, i) in trustPoints"
        :key="i"
        class="flex items-center gap-2 text-start text-sm font-medium text-success-deep"
      >
        <AppIcon :path="mdiCheck" :size="16" class="shrink-0" />
        <span>{{ point }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { mdiMinus, mdiPlus, mdiCheck } from "@mdi/js";
import type { TourDateOption, TourGift, TourPrivateOption } from "~/composables/useTourDetail";

const props = defineProps<{
  /** Tour id — carried to /checkout so it can quote & book. */
  id: string;
  price: number;
  dates: TourDateOption[];
  /** Shown as the header scarcity badge, e.g. "6 seats left". */
  seatsBadge: string;
  /** From the tour's `cancellation_policy`; null hides the free-cancellation line. */
  freeCancellationDays?: number | null;
  /** Private option; null hides the tour-type switch. */
  privateTour?: TourPrivateOption | null;
  /** Gifts the visitor added from the gifts section (priced into the total). */
  gifts?: TourGift[];
}>();

const { t } = useI18n();
const localePath = useLocalePath();

// Upper bound of the quote / booking API (`adults` 1–50) for dates with no seat limit.
const API_MAX_TRAVELERS = 50;

// The chosen date's id. The parent preselects it (from `?departure=` when
// checkout sent the visitor back, else the first date with seats) and shows it
// in the facts bar too.
const route = useRoute();
const selectedDate = defineModel<string>("selectedDate", { default: "" });
const mustPickDate = computed(() => route.query.pick_date === "1");
const selected = computed(() => props.dates.find((d) => d.id === selectedDate.value) ?? null);

// Shared (per seat) or private (whole group, one price). Owned by the parent so
// the guide card can switch to private too; `?type=private` restores it.
const type = defineModel<"shared" | "private">("type", { default: "shared" });
const isPrivate = computed(() => !!props.privateTour && type.value === "private");
const typeOptions = computed(() => [
  { value: "shared" as const, label: t("tours.detail.type_shared"), hint: t("tours.detail.type_shared_hint") },
  { value: "private" as const, label: t("tours.detail.type_private"), hint: t("tours.detail.type_private_hint") },
]);

// The stepper can't exceed the chosen date's remaining seats (re-capped when
// the date changes). The API re-checks this on quote and on booking.
// A private group is capped by the option's `max_people` instead of seats.
const maxTravelers = computed(() => {
  const left = isPrivate.value ? props.privateTour?.maxPeople : selected.value?.remaining;
  return left == null ? API_MAX_TRAVELERS : Math.min(left, API_MAX_TRAVELERS);
});
const travelers = ref(Math.max(1, Math.min(2, maxTravelers.value)));
watch(maxTravelers, (max) => {
  if (travelers.value > max) travelers.value = Math.max(1, max);
});
const atSeatLimit = computed(
  () =>
    (isPrivate.value ? props.privateTour?.maxPeople : selected.value?.remaining) != null &&
    maxTravelers.value > 0 &&
    travelers.value >= maxTravelers.value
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
      query: {
        tour: props.id,
        departure: selected.value.departure,
        adults: travelers.value,
        ...(isPrivate.value ? { type: "private" } : {}),
        ...(props.gifts?.length ? { gifts: props.gifts.map((g) => g.id).join(",") } : {}),
      },
    })
  );
}

const currency = computed(() => t("tours.currency"));
const fmt = (n: number) => `${n.toLocaleString("en-US")} ${currency.value}`;

const priceLabel = computed(() => fmt(isPrivate.value ? props.privateTour!.price : props.price));
const tourTotal = computed(() =>
  isPrivate.value ? props.privateTour!.price : props.price * travelers.value
);
const giftsTotal = computed(() => (props.gifts ?? []).reduce((sum, g) => sum + g.price, 0));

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
  @apply inline-flex h-11 w-11 items-center md:h-9 md:w-10 justify-center rounded-tile border border-fg-subtle/50 text-fg transition hover:border-primary hover:text-primary-deep disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg;
}
</style>
