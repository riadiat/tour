<template>
  <div class="overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-black/5">
    <!-- Cover. Fixed width/height (not sizes="100vw") so it renders crisp. -->
    <NuxtImg
      :src="tourImage || '/hero/diriyah.png'"
      :alt="t('checkout.summary.image_alt')"
      width="420"
      height="170"
      class="h-[170px] w-full object-cover"
    />

    <div class="flex flex-col gap-4 p-5">
      <h2 class="text-lg font-bold leading-snug text-fg">
        {{ tourTitle || t("checkout.summary.tour_title") }}
      </h2>

      <!-- Meta rows — emoji glyphs live in the i18n strings to match the design. -->
      <ul class="flex flex-col gap-2 text-sm text-fg-muted">
        <li v-for="(line, i) in metaLines" :key="i">{{ line }}</li>
      </ul>

      <hr class="border-border" />

      <!-- Price breakdown: label leads (start), amount on the end edge. -->
      <dl class="flex flex-col gap-2.5 text-sm">
        <div v-for="row in rows" :key="row.label" class="flex items-center justify-between gap-3">
          <dt class="text-fg-muted">{{ row.label }}</dt>
          <dd class="font-semibold text-fg">{{ row.value }}</dd>
        </div>
      </dl>

      <hr class="border-border" />

      <div class="flex items-center justify-between gap-3">
        <span class="text-base font-bold text-fg">{{ t("checkout.summary.total") }}</span>
        <span class="text-xl font-extrabold text-primary-deep">{{ totalValue }}</span>
      </div>

      <!-- Cancellation policy -->
      <div class="rounded-surface bg-surface-muted p-3">
        <p class="text-sm font-semibold text-fg">{{ t("checkout.summary.cancellation_title") }}</p>
        <p class="mt-1 text-xs leading-relaxed text-fg-muted">{{ cancellationDetail }}</p>
      </div>

      <!-- CTA: locked (grey) until the account is ready, then the ember pay button. -->
      <button
        type="button"
        :disabled="!canPay || paying"
        class="w-full rounded-control py-3.5 text-base font-bold transition"
        :class="
          canPay && !paying
            ? 'bg-accent text-white hover:bg-accent-deep'
            : 'cursor-not-allowed bg-surface-muted text-fg-subtle'
        "
        @click="emit('pay')"
      >
        {{ ctaLabel }}
      </button>

      <p class="text-center text-xs leading-relaxed text-fg-muted">
        {{ t("checkout.summary.secure_note") }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TourQuote } from "~/composables/useBooking";

const props = withDefaults(
  defineProps<{
    ready: boolean;
    /** Live quote from POST tours/{id}/quote; null ⇒ render the i18n sample. */
    quote?: TourQuote | null;
    tourTitle?: string | null;
    tourImage?: string | null;
    /** Pre-formatted meta lines (date · location · guide). */
    tourMeta?: string[] | null;
    paying?: boolean;
  }>(),
  { quote: null, tourTitle: null, tourImage: null, tourMeta: null, paying: false }
);

const emit = defineEmits<{ pay: [] }>();

const { t } = useI18n();

const money = (n: number, currency = props.quote?.currency || "SAR") =>
  `${(Number(n) || 0).toLocaleString("en-US")} ${currency}`;

const metaLines = computed(() =>
  props.tourMeta?.length
    ? props.tourMeta
    : [t("checkout.summary.date"), t("checkout.summary.location"), t("checkout.summary.guide")]
);

// Resolved {label, value} price rows: live quote lines + discount + tax, or the
// i18n sample when there's no quote yet.
const rows = computed(() => {
  const q = props.quote;
  if (!q) {
    return [
      { label: t("checkout.summary.adults"), value: t("checkout.summary.adults_price") },
      { label: t("checkout.summary.children"), value: t("checkout.summary.children_price") },
      { label: t("checkout.summary.tax"), value: t("checkout.summary.tax_value") },
    ];
  }
  const out = q.lines.map((l) => ({ label: l.label, value: money(l.amount, q.currency) }));
  if (q.discount) {
    out.push({
      label: `${t("checkout.summary.discount")} (${q.discount.code})`,
      value: `- ${money(q.discount.amount, q.currency)}`,
    });
  }
  if (q.tax) {
    out.push({
      label: t("checkout.summary.tax"),
      value: q.tax.included ? t("checkout.summary.tax_value") : money(q.tax.amount, q.currency),
    });
  }
  return out;
});

const totalValue = computed(() =>
  props.quote ? money(props.quote.total, props.quote.currency) : t("checkout.summary.total_value")
);
const cancellationDetail = computed(
  () => props.quote?.cancellation_policy?.summary ?? t("checkout.summary.cancellation_detail")
);

// Payable once the account is ready and (if we have a quote) the tour is bookable.
const canPay = computed(() => props.ready && (props.quote ? props.quote.bookable : true));
const ctaLabel = computed(() => {
  if (props.paying) return t("checkout.summary.cta_paying");
  if (!props.ready) return t("checkout.summary.cta_locked");
  return t("checkout.summary.cta_pay", { total: totalValue.value });
});
</script>
