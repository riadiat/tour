<template>
  <CompanyLinkCard :title="t('company.settings.sections.notifications')">
    <ul class="flex flex-col gap-3">
      <!-- Label on the start edge, switch on the end. -->
      <li v-for="key in KEYS" :key="key" class="flex items-center justify-between gap-3">
        <span class="text-sm text-fg">{{ t(`company.settings.notify.${key}`) }}</span>
        <AppToggle :model-value="key !== 'marketing'" :aria-label="t(`company.settings.notify.${key}`)" disabled />
      </li>
    </ul>
    <p class="text-xs text-fg-muted">{{ t("company.settings.notify_soon") }}</p>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
// No preferences endpoint yet: the switches show the platform defaults and
// are read-only until one exists (BACKEND_REQUESTS.md #24).
const KEYS = ["request", "booking", "review", "marketing"] as const;
const { t } = useI18n();
</script>
