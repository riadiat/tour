<template>
  <CompanyOfferView :draft="draft" :loading="loading" :requests-to="requestsTo" @submit="onSubmit" />
</template>

<script setup lang="ts">
import type { OfferForm } from "~/types/company";

definePageMeta({ layout: "company" });

const route = useRoute();
const { t } = useI18n();
const { to } = useCompanyDashboard();

const id = computed(() => String(route.params.id));
const { draft, loading, submit } = useCompanyOffer(id);
const requestsTo = computed(() => to("/requests"));

async function onSubmit(values: OfferForm, opts: { draft: boolean }) {
  await submit(values, opts);
  await navigateTo(requestsTo.value);
}

useSeoMeta({ title: () => t("company.offer.title", { title: draft.value.title }) });
</script>
