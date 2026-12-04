<template>
  <section class="bg-bg py-8 md:py-12">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <!-- Progress rail + success hero, centered across the full width. -->
      <CheckoutStepper />
      <CheckoutSuccessHeader />

      <!-- Two columns: the ticket sticks on the start edge (right in RTL), the
           "before the trip" guidance fills the rest on the end edge. -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <CheckoutTicket
          :booking="booking"
          class="w-full lg:sticky lg:top-24 lg:w-[380px] lg:shrink-0"
        />

        <div class="flex min-w-0 flex-1 flex-col gap-6">
          <CheckoutNextSteps :booking="booking" />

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
// Booking confirmation (post-payment) screen. The payment gateway returns the
// user to /payment/success?reference=… and the app forwards that reference (or
// a booking `code`) here; we fetch the real booking and feed the ticket +
// next-steps. With no reference / on a failed fetch the children fall back to
// the localized sample content (`checkout.confirmed.*`).
const { t } = useI18n();
const route = useRoute();
const { get } = useBooking();

const reference = computed(() =>
  String(route.query.reference ?? route.query.code ?? route.query.booking ?? "")
);

const { data: booking } = await useAsyncData(
  () => `booking-${reference.value || "none"}`,
  async () => {
    if (!reference.value) return null;
    try {
      return await get(reference.value);
    } catch {
      return null;
    }
  },
  { watch: [reference] }
);

useSeoMeta({
  title: () => t("checkout.confirmed.seo_title"),
  description: () => t("checkout.confirmed.seo_description"),
});
</script>
