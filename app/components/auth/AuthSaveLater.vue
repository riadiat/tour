<template>
  <button
    type="button"
    class="mx-auto flex items-center gap-1.5 text-[13px] font-semibold text-[#6a7282] transition hover:text-[#101828] disabled:cursor-wait disabled:opacity-60"
    :disabled="loading || disabled"
    :aria-busy="loading || undefined"
  >
    <AppSpinner v-if="loading" />
    <AppIcon v-else :path="mdiContentSaveOutline" :size="16" />
    {{ loading ? t("auth.saving") : t("auth.save_later") }}
  </button>
</template>

<script setup lang="ts">
import { mdiContentSaveOutline } from "@mdi/js";

/** "احفظ وكمّل لاحقاً". The page handles `@click` (the click falls through). */
defineProps<{ loading?: boolean; disabled?: boolean }>();
const { t } = useI18n();
</script>
