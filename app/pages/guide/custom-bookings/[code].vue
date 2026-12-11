<template>
  <CustomBookingDetail scope="guide" :base-path="localePath('/guide/custom-bookings')" />
</template>

<script setup lang="ts">
definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const localePath = useLocalePath();
</script>
