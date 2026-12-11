<template>
  <!-- GET/PUT company/notification-settings (company-cycle doc §6): an alias
       of the account's traveller settings. Accepted-offer alerts always arrive. -->
  <CompanyLinkCard :title="t('company.settings.sections.notifications')">
    <div v-if="loading" class="h-24 animate-pulse rounded-control bg-surface-muted" aria-busy="true" />

    <div v-else-if="loadFailed" class="flex flex-col items-start gap-2" role="alert">
      <p class="text-sm text-fg-muted">{{ t("company.common.load_error") }}</p>
      <CompanyButton variant="outline" size="sm" @click="() => refresh()">{{ t("company.common.retry") }}</CompanyButton>
    </div>

    <ul v-else class="flex flex-col gap-3">
      <!-- Label on the start edge, switch on the end. -->
      <li v-for="row in items" :key="row.id" class="flex items-center justify-between gap-3">
        <span class="min-w-0">
          <span class="block text-sm text-fg">{{ row.title }}</span>
          <span v-if="row.meta" class="block text-xs text-fg-muted">{{ row.meta }}</span>
        </span>
        <AppToggle
          :model-value="row.enabled"
          :aria-label="row.title"
          :disabled="row.locked || busy === row.id"
          @update:model-value="toggle(row.id, $event)"
        />
      </li>
    </ul>

    <p v-if="error" class="text-sm text-danger-deep" role="alert">{{ error }}</p>
    <p class="text-xs text-fg-muted">{{ t("company.settings.notify_offer_accepted") }}</p>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { items, loading, loadFailed, refresh, setEnabled } = useNotificationSettings("company/notification-settings");

const busy = ref("");
const error = ref("");

async function toggle(key: string, enabled: boolean) {
  error.value = "";
  busy.value = key;
  try {
    await setEnabled(key, enabled);
  } catch {
    error.value = t("company.common.error");
  } finally {
    busy.value = "";
  }
}
</script>
