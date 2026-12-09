<template>
  <section
    class="flex h-full flex-col gap-3.5 rounded-[20px] border border-border bg-surface p-5 sm:p-6"
  >
    <h2 class="text-xl font-bold text-primary-darkest">
      {{ t("profile.notifications_title") }}
    </h2>

    <p v-if="loading" class="text-sm text-fg-muted">{{ t("profile.loading") }}</p>

    <!-- No switches that save nothing: when the settings can't be loaded the
         card says so instead of showing local, unsaved toggles. -->
    <p v-else-if="loadFailed" class="text-sm text-fg-muted" role="status">
      {{ t("profile.notifications_load_error") }}
    </p>

    <p v-else-if="!items.length" class="text-sm text-fg-muted">
      {{ t("profile.notifications_empty") }}
    </p>

    <!-- Each row: label on the start (right), switch on the end. -->
    <template v-else>
      <div
        v-for="item in items"
        :key="item.id"
        class="flex items-center justify-between gap-3"
      >
        <div class="text-start">
          <p class="text-[15px] font-semibold text-fg">
            {{ item.title }}<span v-if="item.locked"> 🔒</span>
          </p>
          <p v-if="item.meta" class="text-[13px] text-fg-muted">{{ item.meta }}</p>
        </div>

        <AppToggle
          :model-value="item.enabled"
          :disabled="item.locked || saving === item.id"
          :aria-label="item.title"
          @update:model-value="(v: boolean) => toggle(item.id, v)"
        />
      </div>

      <p v-if="saveError" class="text-[13px] font-semibold text-danger" role="alert">
        {{ saveError }}
      </p>
    </template>

    <p class="mt-auto pt-1 text-xs text-fg-muted">
      {{ t("profile.notifications_note") }}
    </p>
  </section>
</template>

<script setup lang="ts">
// Live preferences: GET/PUT tours/my/notification-settings (see
// useNotificationSettings). Each switch saves on change; a refused save flips
// the switch back and says so.
const { t } = useI18n();
const { items, loading, loadFailed, setEnabled } = useNotificationSettings();

const saving = ref<string | null>(null);
const saveError = ref<string | null>(null);

async function toggle(key: string, enabled: boolean) {
  saveError.value = null;
  saving.value = key;
  try {
    await setEnabled(key, enabled);
  } catch (e) {
    saveError.value = rateLimitMessage(e, t) ?? parseAuthError(e).message ?? t("profile.notifications_save_error");
  } finally {
    saving.value = null;
  }
}
</script>
