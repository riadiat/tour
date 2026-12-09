<template>
  <CompanyComingSoon />
</template>

<script setup lang="ts">
// Any dashboard URL without a screen of its own.
definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
useSeoMeta({ title: () => t("company.soon.title") });
</script>
