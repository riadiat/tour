<template>
  <section class="rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 md:p-6">
    <h2 class="text-lg font-bold text-fg">{{ t("checkout.payment.title") }}</h2>

    <!-- Until the phone is verified the whole list is dimmed and inert; the page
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
        :sub="t(`checkout.payment.methods.${m}.sub`)"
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
          class="flex shrink-0 items-center justify-center rounded-control border border-primary px-5 text-sm font-bold text-primary transition hover:bg-primary/5"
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
defineProps<{ selected: string; locked?: boolean }>();
const emit = defineEmits<{ "update:selected": [string] }>();

const { t } = useI18n();

// Order matches the Figma design. Labels/subtitles resolve from i18n so both
// locales stay in sync (see `checkout.payment.methods.*`). Tabby is omitted —
// the booking API doesn't support it (only apple_pay, mada, card, tamara).
const methods = ["applepay", "mada", "card", "tamara"] as const;

const gift = ref(false);
</script>
