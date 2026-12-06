<template>
  <div class="grid place-items-center rounded-card border border-border bg-surface px-6 py-16 text-center md:py-24">
    <span class="grid size-16 place-items-center rounded-full bg-primary/10 text-primary-deep">
      <AppIcon :path="mdiProgressClock" :size="32" />
    </span>
    <h1 class="mt-5 text-2xl font-bold text-fg">{{ t("company.soon.title") }}</h1>
    <p class="mt-2 max-w-md text-fg-muted">{{ t("company.soon.body") }}</p>
    <CompanyButton class="mt-6" :to="to('/requests')">{{ t("company.soon.cta") }}</CompanyButton>
  </div>
</template>

<script setup lang="ts">
import { mdiProgressClock } from "@mdi/js";

// Placeholder for dashboard sections that have no design yet.
const { t } = useI18n();
const { to } = useCompanyDashboard();
</script>
