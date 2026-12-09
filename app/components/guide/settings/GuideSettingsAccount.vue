<template>
  <GuideSettingsCard :title="t('guide.settings.account.title')">
    <GuideSettingsRow :title="t('guide.settings.account.pause')" :description="t('guide.settings.account.pause_desc')">
      <AppToggle
        :model-value="pauseRequests"
        :aria-label="t('guide.settings.account.pause')"
        :disabled="disabled"
        @update:model-value="emit('update:pauseRequests', $event)"
      />
    </GuideSettingsRow>

    <GuideSettingsRow :title="t('guide.settings.account.delete')" :description="t('guide.settings.account.delete_desc')">
      <CompanyButton variant="danger" @click="confirmOpen = true">{{ t("guide.settings.account.delete") }}</CompanyButton>
    </GuideSettingsRow>

    <!-- No self-service deletion endpoint yet: support handles it. -->
    <AppDialog :open="confirmOpen" size="sm" :title="t('guide.settings.account.delete_title')" @close="confirmOpen = false">
      <p class="text-sm text-fg-muted">{{ t("guide.settings.account.delete_body") }}</p>
      <template #footer>
        <CompanyButton :to="localePath('/contact')">{{ t("guide.settings.account.contact") }}</CompanyButton>
        <CompanyButton variant="outline" @click="confirmOpen = false">{{ t("guide.settings.account.cancel") }}</CompanyButton>
      </template>
    </AppDialog>
  </GuideSettingsCard>
</template>

<script setup lang="ts">
defineProps<{ pauseRequests: boolean; disabled?: boolean }>();
const emit = defineEmits<{ "update:pauseRequests": [value: boolean] }>();

const { t } = useI18n();
const localePath = useLocalePath();
const confirmOpen = ref(false);
</script>
