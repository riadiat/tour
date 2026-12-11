<template>
  <CustomBookingsView scope="guide" :base-path="localePath('/guide/custom-bookings')" />
</template>

<script setup lang="ts">
definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const localePath = useLocalePath();
useSeoMeta({ title: () => t("cycle.bookings_title") });
</script>
