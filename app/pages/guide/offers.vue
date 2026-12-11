<template>
  <SentOffersView
    scope="guide"
    :request-to="(id) => localePath(`/guide/requests/${id}`)"
    :breadcrumb="[{ label: t('guide.nav.requests'), to: localePath('/guide/requests') }, { label: t('company.offers.title') }]"
  />
</template>

<script setup lang="ts">
// «عروضي المرسلة»: every offer the guide sent (GET tours/guide/offers, offer cycle 2026-12-10 §3.2).
definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const localePath = useLocalePath();

useSeoMeta({ title: () => t("company.offers.title") });
</script>
