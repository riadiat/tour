<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader
      :title="t('company.offer.page_title')"
      :breadcrumb="[{ label: t('company.nav.requests'), to: requestsTo }, { label: `#${id}` }]"
    />
    <!-- The offer composer (CompanyOfferView + useCompanyOffer) needs
         GET company/requests/{id} to show the real request and
         POST company/requests/{id}/offers to send it. Neither is wired yet —
         the old screen showed a sample request and its submit did nothing —
         so the page says so instead of pretending to send an offer. -->
    <CompanyComingSoon section />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const route = useRoute();
const { t } = useI18n();
const { to } = useCompanyDashboard();

const id = computed(() => String(route.params.id));
const requestsTo = computed(() => to("/requests"));

useSeoMeta({ title: () => t("company.offer.page_title") });
</script>
