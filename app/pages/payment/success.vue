<template>
  <section class="flex min-h-[50vh] items-center justify-center bg-bg">
    <AppSpinner />
  </section>
</template>

<script setup lang="ts">
// The payment gateway's return URL: the API's callback redirects the browser to
// /payment/success?result=…&reference=… once the payment is captured. Hand the
// reference to the booking confirmation page, which loads the booking by it.
const route = useRoute();
const localePath = useLocalePath();

const reference = String(route.query.reference ?? route.query.code ?? "");

await navigateTo(
  reference
    ? localePath({ path: "/checkout/confirmed", query: { reference } })
    : localePath("/profile"),
  { replace: true }
);
</script>
