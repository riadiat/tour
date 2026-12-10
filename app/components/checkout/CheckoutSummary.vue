<template>
  <div class="overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-black/5">
    <!-- Cover. Fixed width/height (not sizes="100vw") so it renders crisp. -->
    <NuxtImg
      v-if="tourImage"
      :src="tourImage"
      :alt="t('checkout.summary.image_alt')"
      width="420"
      height="170"
      format="webp"
      class="h-[170px] w-full object-cover"
    />

    <div class="flex flex-col gap-4 p-5">
      <h2 v-if="tourTitle" class="text-lg font-bold leading-snug text-fg">
        {{ tourTitle }}
      </h2>

      <!-- Meta rows — emoji glyphs live in the i18n strings to match the design. -->
      <ul v-if="metaLines.length" class="flex flex-col gap-2 text-sm text-fg-muted">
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
      <div v-if="cancellationDetail" class="rounded-surface bg-surface-muted p-3">
        <!-- Policy name and text both come from the quote (per-tour policy). -->
        <p class="text-sm font-semibold text-fg">
          {{ cancellationLabel ? t("checkout.summary.cancellation_named", { label: cancellationLabel }) : t("tours.detail.cancellation_title") }}
        </p>
        <p class="mt-1 text-xs leading-relaxed text-fg-muted">{{ cancellationDetail }}</p>
      </div>

      <!-- CTA: locked (grey) until the account is ready, then the ember pay button. -->
      <button
        type="button"
        :disabled="!canPay || paying"
        class="w-full rounded-control py-3.5 text-base font-bold transition"
        :class="
          canPay && !paying
            ? 'bg-primary-fill text-white hover:bg-primary-fill-hover'
            : 'cursor-not-allowed bg-surface-muted text-fg-subtle'
        "
        :aria-busy="paying || undefined"
        @click="emit('pay')"
      >
        <span class="inline-flex items-center justify-center gap-2">
          <AppSpinner v-if="paying" />
          {{ ctaLabel }}
        </span>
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
    /** The page rejected this party (e.g. more travellers than seats left). */
    blocked?: boolean;
    /** The booker's required details (name / email) are empty or invalid. */
    contactMissing?: boolean;
    /** Live quote from POST tours/{id}/quote; null ⇒ no price rows yet. */
    quote?: TourQuote | null;
    tourTitle?: string | null;
    tourImage?: string | null;
    /** Pre-formatted meta lines (date · location · guide). */
    tourMeta?: string[] | null;
    paying?: boolean;
  }>(),
  { blocked: false, contactMissing: false, quote: null, tourTitle: null, tourImage: null, tourMeta: null, paying: false }
);

const emit = defineEmits<{ pay: [] }>();

const { t } = useI18n();

// Same money format as the tour page ("4,900 ر.س"); the API's "SAR" is a code,
// not a label, so the locale's currency label is shown instead.
const money = (n: number) => formatMoney(n, t("tours.currency"));

// "14 بالغًا" / "طفلان (2–12)": the count with the right Arabic plural form.
// Unknown line keys fall back to "<quantity> <API label>".
const lineLabel = (key: string, quantity: number, label: string) => {
  if (key === "adults" || key === "children") {
    return t(`checkout.summary.line_${key}`, { count: quantity }, quantity);
  }
  return `${quantity} ${label}`;
};

const metaLines = computed(() => props.tourMeta ?? []);

// Price rows from the live quote: lines + discount + tax.
const rows = computed(() => {
  const q = props.quote;
  if (!q) return [];
  const out = q.lines.map((l) => ({
    label: lineLabel(l.key, l.quantity, l.label),
    value: money(l.amount),
  }));
  if (q.discount) {
    out.push({
      label: `${t("checkout.summary.discount")} (${q.discount.code})`,
      value: `- ${money(q.discount.amount)}`,
    });
  }
  if (q.tax) {
    out.push({
      label: t("checkout.summary.tax"),
      value: q.tax.included ? t("checkout.summary.tax_value") : money(q.tax.amount),
    });
  }
  return out;
});

const totalValue = computed(() =>
  props.quote ? money(props.quote.total) : "—"
);
const cancellationDetail = computed(() => props.quote?.cancellation_policy?.summary ?? "");
const cancellationLabel = computed(() => props.quote?.cancellation_policy?.label ?? "");

// A real, positive total from the live quote: never offer "pay" without one.
const hasTotal = computed(() => Number(props.quote?.total) > 0);
// Payable once the account is ready and the live quote says the tour is bookable.
const canPay = computed(
  () => props.ready && !props.blocked && !props.contactMissing && !!props.quote?.bookable && hasTotal.value
);
const ctaLabel = computed(() => {
  if (props.paying) return t("checkout.summary.cta_paying");
  if (!props.ready) return t("checkout.summary.cta_locked");
  if (props.blocked) return t("checkout.summary.cta_blocked");
  if (props.contactMissing) return t("checkout.summary.cta_contact");
  if (!hasTotal.value) return t("checkout.summary.cta_unavailable");
  return t("checkout.summary.cta_pay", { total: totalValue.value });
});
</script>
