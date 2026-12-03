<template>
  <section class="bg-bg py-8 md:py-12">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <!-- Progress rail + success hero, centered across the full width. -->
      <CheckoutStepper />
      <CheckoutSuccessHeader />

      <!-- Two columns: the ticket sticks on the start edge (right in RTL), the
           "before the trip" guidance fills the rest on the end edge. -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <CheckoutTicket class="w-full lg:sticky lg:top-24 lg:w-[380px] lg:shrink-0" />

        <div class="flex min-w-0 flex-1 flex-col gap-6">
          <CheckoutNextSteps />

          <!-- Change / cancel pointer. -->
          <div class="rounded-card bg-surface-muted p-6">
            <p class="font-semibold text-fg">{{ t("checkout.confirmed.cancel.title") }}</p>
            <p class="mt-1 text-sm text-fg-muted">{{ t("checkout.confirmed.cancel.detail") }}</p>
          </div>

          <CheckoutRelated />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// Booking confirmation (post-payment) screen. Pure presentation for now — all
// sample values come from `checkout.confirmed.*` in the locale files; swap for
// real booking data once the payment flow lands.
const { t } = useI18n();

useSeoMeta({
  title: () => t("checkout.confirmed.seo_title"),
  description: () => t("checkout.confirmed.seo_description"),
});
</script>
