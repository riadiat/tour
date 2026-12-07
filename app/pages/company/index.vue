<template>
  <CompanyComingSoon />
</template>

<script setup lang="ts">
// Dashboard home has no design yet.
definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
useSeoMeta({ title: () => t("company.nav.dashboard") });
</script>
