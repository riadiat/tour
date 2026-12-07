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
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="step-btn"
          :disabled="travelers <= 1"
          :aria-label="t('tours.detail.travelers')"
          @click="travelers = Math.max(1, travelers - 1)"
        >
          <AppIcon :path="mdiMinus" :size="16" />
        </button>
        <span class="w-6 text-center text-sm font-bold text-fg">{{ travelers }}</span>
        <button
          type="button"
          class="step-btn"
          :disabled="travelers >= maxTravelers"
          :aria-label="t('tours.detail.travelers')"
          @click="travelers = Math.min(maxTravelers, travelers + 1)"
        >
          <AppIcon :path="mdiPlus" :size="16" />
        </button>
      </div>
    </div>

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
      class="mt-4 w-full rounded-control bg-primary py-3.5 text-sm font-bold text-white transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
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
}>();

const { t } = useI18n();
const localePath = useLocalePath();

// "Book now" carries the tour + chosen party size to checkout, which quotes and
// creates the booking there.
function goToCheckout() {
  navigateTo(
    localePath({ path: "/checkout", query: { tour: props.id, adults: travelers.value } })
  );
}

const maxTravelers = 14;
const travelers = ref(2);
const selectedDate = ref(props.dates[0]?.id ?? "");

const currency = computed(() => t("tours.currency"));
const fmt = (n: number) => `${n.toLocaleString("en-US")} ${currency.value}`;

const priceLabel = computed(() => fmt(props.price));
const subtotalLabel = computed(() => fmt(props.price * travelers.value));

const trustPoints = computed(() => [
  t("tours.detail.trust1"),
  t("tours.detail.trust2"),
  t("tours.detail.trust3"),
]);
</script>

<style scoped>
.step-btn {
  @apply inline-flex h-11 w-11 items-center md:h-9 md:w-9 justify-center rounded-control border border-border text-fg transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg;
}
</style>
