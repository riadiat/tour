<template>
  <CustomBookingDetail scope="company" :base-path="to('/custom-bookings')" />
</template>

<script setup lang="ts">
definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { to } = useCompanyDashboard();
</script>
