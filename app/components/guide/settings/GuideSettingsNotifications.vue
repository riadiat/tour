<template>
  <GuideSettingsCard :title="t('guide.settings.notifications.title')">
    <p class="text-meta text-fg-muted">
      {{ t(female ? "guide.settings.notifications.hint_f" : "guide.settings.notifications.hint_m") }}
    </p>

    <p v-if="!modelValue.length" class="text-sm text-fg-muted">{{ t("guide.settings.notifications.empty") }}</p>

    <!-- One row per notification type: title + channels on the start, switch on the end. -->
    <div v-for="row in modelValue" :key="row.id" class="border-t border-border pt-3 first-of-type:border-t-0">
      <GuideSettingsRow :title="row.title" :description="row.meta">
        <AppToggle
          :model-value="row.enabled"
          :aria-label="row.title"
          :disabled="disabled || row.locked"
          @update:model-value="set(row.id, $event)"
        />
      </GuideSettingsRow>
    </div>
  </GuideSettingsCard>
</template>

<script setup lang="ts">
import type { NotificationPref } from "~/composables/useProfile";

const props = defineProps<{
  modelValue: NotificationPref[];
  female?: boolean;
  disabled?: boolean;
}>();

const emit = defineEmits<{ "update:modelValue": [value: NotificationPref[]] }>();

const { t } = useI18n();

function set(id: string, enabled: boolean) {
  emit("update:modelValue", props.modelValue.map((r) => (r.id === id && !r.locked ? { ...r, enabled } : r)));
}
</script>
