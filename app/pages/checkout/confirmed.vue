<template>
  <section class="bg-bg pb-16 pt-8">
    <div class="mx-auto max-w-[1040px] px-4 md:px-8">
      <!-- Progress rail + success hero, centered across the full width. -->
      <CheckoutStepper v-if="booking" :done="isPending ? 1 : 3" />
      <CheckoutSuccessHeader v-if="booking" :booking="booking" />

      <!-- Two columns: "before the trip" guidance on the start edge (right in
           RTL), the ticket sticks on the end edge. Ticket first on mobile. -->
      <div class="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div class="order-last flex min-w-0 flex-1 flex-col gap-5 lg:order-first">
          <CheckoutNextSteps v-if="booking" :booking="booking" @updated="booking = $event" />

          <!-- Change / cancel (and complete payment while pending). -->
          <CheckoutManage v-if="booking" :booking="booking" @updated="booking = $event" />
        </div>

        <CheckoutTicket
          v-if="booking"
          :booking="booking"
          class="w-full lg:sticky lg:top-24 lg:w-[380px] lg:shrink-0"
        />
      </div>

      <!-- "Continue your trip" cross-sell, full width under the body. -->
      <CheckoutRelated v-if="booking" :tour-id="booking.tour.id" class="mt-12" />
    </div>
  </section>
</template>

<script setup lang="ts">
// Booking confirmation (post-payment) screen. The payment gateway returns the
// user to /payment/success?reference=… and the app forwards that reference (or
// a booking `code`) here; we fetch the real booking and feed the ticket +
// next-steps. No reference, or a booking that can't be loaded (404 / not
// yours), is a 404.
const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const { get } = useBooking();

const reference = computed(() =>
  String(route.query.reference ?? route.query.code ?? route.query.booking ?? "")
);

// The booking endpoints need a session; send signed-out visitors to log in.
if (!useAuth().isAuthenticated.value) {
  await navigateTo(localePath({ path: "/login", query: { redirect: route.fullPath } }));
}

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

if (!booking.value) {
  throw createError({ statusCode: 404, statusMessage: "Booking not found", fatal: true });
}

const isPending = computed(() => booking.value?.status?.value === "pending_payment");

useSeoMeta({
  title: () => t("checkout.confirmed.seo_title"),
  description: () => t("checkout.confirmed.seo_description"),
});
</script>
