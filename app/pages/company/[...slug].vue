<template>
  <CompanyComingSoon />
</template>

<script setup lang="ts">
// Any dashboard section without a design yet (customers, reviews, settings…).
definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
useSeoMeta({ title: () => t("company.soon.title") });
</script>
