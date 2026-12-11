<template>
  <SentOffersView
    scope="company"
    :request-to="(id) => to(`/requests/${id}/offer`)"
    :breadcrumb="[{ label: t('company.nav.requests'), to: to('/requests') }, { label: t('company.offers.title') }]"
  />
</template>

<script setup lang="ts">
// «عروضي»: every offer the company sent (GET company/offers, company-cycle doc §3.6).
definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
const { to } = useCompanyDashboard();

useSeoMeta({ title: () => t("company.offers.title") });
</script>
