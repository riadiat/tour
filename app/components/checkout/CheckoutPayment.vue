<template>
  <section class="rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 md:p-6">
    <h2 class="text-lg font-bold text-fg">{{ t("checkout.payment.title") }}</h2>

    <!-- Until the email is verified the whole list is dimmed and inert; the page
         shows a CheckoutNotice explaining why. -->
    <div
      class="mt-5 flex flex-col gap-3 transition"
      :class="locked && 'pointer-events-none select-none opacity-50'"
      :aria-disabled="locked || undefined"
    >
      <CheckoutPaymentOption
        v-for="m in methods"
        :key="m"
        :value="m"
        :title="t(`checkout.payment.methods.${m}.title`)"
        :sub="subFor(m)"
        :chip="t(`checkout.payment.methods.${m}.chip`)"
        :selected="selected === m"
        @select="emit('update:selected', $event)"
      />

      <!-- Discount code: input leads (start), apply button on the end edge. -->
      <div class="flex items-stretch gap-2.5">
        <div class="flex-1">
          <AppTextField name="checkout-discount" :placeholder="t('checkout.payment.discount_ph')" />
        </div>
        <button
          type="button"
          class="flex shrink-0 items-center justify-center rounded-control border border-primary px-5 text-sm font-bold text-primary-deep transition hover:bg-primary/5"
        >
          {{ t("checkout.payment.apply") }}
        </button>
      </div>

      <CheckoutCheckbox v-model="gift" class="mt-1">
        {{ t("checkout.payment.gift") }}
      </CheckoutCheckbox>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { TourQuote } from "~/composables/useBooking";

const props = withDefaults(
  defineProps<{
    selected: string;
    locked?: boolean;
    /** Live quote: drives the Tamara instalment amount and availability. */
    quote?: TourQuote | null;
  }>(),
  { locked: false, quote: null }
);
const emit = defineEmits<{ "update:selected": [string] }>();

const { t } = useI18n();
const config = useRuntimeConfig();

// Order matches the Figma design. Labels/subtitles resolve from i18n so both
// locales stay in sync (see `checkout.payment.methods.*`). Tabby is omitted —
// the booking API doesn't support it (only apple_pay, mada, card, tamara).
const ALL_METHODS = ["applepay", "mada", "card", "tamara"] as const;
type Method = (typeof ALL_METHODS)[number];

// Tamara pay-in-3: the instalment is the quote total split evenly (2 dp), and
// the option only shows while the total is inside Tamara's allowed range
// (NUXT_PUBLIC_TAMARA_MIN_TOTAL / NUXT_PUBLIC_TAMARA_MAX_TOTAL) and the quote
// lists Tamara. No quote yet ⇒ no amount to promise ⇒ hidden.
const tamara = computed(() => {
  const q = props.quote;
  if (!q) return null;
  const offered = q.payment_methods?.find((m) => m.value === "tamara");
  if (q.payment_methods?.length && !offered) return null;
  const min = Number(config.public.tamaraMinTotal) || 0;
  const max = Number(config.public.tamaraMaxTotal) || Infinity;
  if (q.total < min || q.total > max) return null;
  const count = offered?.instalments?.count || 3;
  return { count, amount: Math.round((q.total / count) * 100) / 100 };
});

const methods = computed<Method[]>(() =>
  ALL_METHODS.filter((m) => m !== "tamara" || tamara.value)
);

// If the total moves out of Tamara's range while it's selected, fall back.
watch(methods, (list) => {
  if (!list.includes(props.selected as Method)) emit("update:selected", list[0] ?? "applepay");
});

function subFor(m: Method) {
  if (m === "tamara" && tamara.value) {
    return t("checkout.payment.methods.tamara.sub", {
      count: tamara.value.count,
      amount: formatMoney(tamara.value.amount, t("tours.currency")),
    });
  }
  return t(`checkout.payment.methods.${m}.sub`);
}

const gift = ref(false);
</script>
