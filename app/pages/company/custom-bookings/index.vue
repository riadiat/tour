<template>
  <CustomBookingsView scope="company" :base-path="to('/custom-bookings')" />
</template>

<script setup lang="ts">
definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
const { to } = useCompanyDashboard();
useSeoMeta({ title: () => t("cycle.bookings_title") });
</script>
