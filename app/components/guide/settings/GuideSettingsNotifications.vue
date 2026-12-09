<template>
  <GuideSettingsCard :title="t('guide.settings.notifications.title')">
    <p class="text-[13px] text-fg-muted">
      {{ t(female ? "guide.settings.notifications.hint_f" : "guide.settings.notifications.hint_m") }}
    </p>

    <div role="table" :aria-label="t('guide.settings.notifications.title')">
      <!-- Type column leads on the start edge, then one column per channel. -->
      <div role="row" class="flex items-center gap-3 py-3 text-xs font-semibold text-fg-muted">
        <span role="columnheader" class="min-w-0 flex-1">{{ t("guide.settings.notifications.type") }}</span>
        <span
          v-for="ch in NOTIFY_CHANNELS"
          :key="ch"
          role="columnheader"
          class="w-16 shrink-0 text-center sm:w-[90px]"
        >
          {{ t(`guide.settings.notifications.channels.${ch}`) }}
        </span>
      </div>

      <div
        v-for="key in NOTIFY_KEYS"
        :key="key"
        role="row"
        class="flex items-center gap-3 border-t border-border py-3"
      >
        <div role="cell" class="min-w-0 flex-1">
          <p class="text-sm font-bold text-fg">{{ t(`guide.settings.notifications.items.${key}.title`) }}</p>
          <p class="mt-0.5 text-xs text-fg-muted">{{ t(`guide.settings.notifications.items.${key}.desc`) }}</p>
        </div>
        <div v-for="ch in NOTIFY_CHANNELS" :key="ch" role="cell" class="flex w-16 shrink-0 justify-center sm:w-[90px]">
          <label class="relative grid size-[18px] cursor-pointer place-items-center">
            <input
              type="checkbox"
              class="peer absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
              :checked="modelValue[key][ch]"
              :disabled="disabled"
              :aria-label="`${t(`guide.settings.notifications.items.${key}.title`)} · ${t(`guide.settings.notifications.channels.${ch}`)}`"
              @change="set(key, ch, ($event.target as HTMLInputElement).checked)"
            />
            <span
              class="pointer-events-none grid size-[18px] place-items-center rounded-[5px] border border-fg-subtle/50 bg-surface text-white transition peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:shadow-focus-teal"
            >
              <AppIcon v-if="modelValue[key][ch]" :path="mdiCheck" :size="14" />
            </span>
          </label>
        </div>
      </div>
    </div>

    <div class="rounded-[12px] bg-surface-muted px-4 py-3">
      <GuideSettingsRow
        :title="t('guide.settings.notifications.quiet_title')"
        :description="t('guide.settings.notifications.quiet_desc')"
      >
        <AppToggle
          :model-value="quietHours"
          :aria-label="t('guide.settings.notifications.quiet_title')"
          :disabled="disabled"
          @update:model-value="emit('update:quietHours', $event)"
        />
      </GuideSettingsRow>
    </div>
  </GuideSettingsCard>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";
import { NOTIFY_CHANNELS, NOTIFY_KEYS } from "~/composables/useGuideSettings";
import type { NotifyChannel, NotifyKey, NotifyMatrix } from "~/composables/useGuideSettings";

const props = defineProps<{
  modelValue: NotifyMatrix;
  quietHours: boolean;
  female?: boolean;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: NotifyMatrix];
  "update:quietHours": [value: boolean];
}>();

const { t } = useI18n();

function set(key: NotifyKey, ch: NotifyChannel, value: boolean) {
  emit("update:modelValue", { ...props.modelValue, [key]: { ...props.modelValue[key], [ch]: value } });
}
</script>
