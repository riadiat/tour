<template>
  <div class="flex gap-3">
    <button
      type="submit"
      class="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-fill py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover disabled:cursor-wait disabled:opacity-60"
      :disabled="loading"
      :aria-busy="loading || undefined"
    >
      <AppSpinner v-if="loading" />
      {{ loading ? (loadingLabel ?? t("auth.sending")) : nextLabel }}
    </button>
    <button
      type="button"
      class="shrink-0 rounded-xl border border-ink-line bg-white px-6 py-3.5 text-base font-bold text-ink-body transition hover:bg-ink-faint disabled:opacity-60"
      :disabled="loading"
      @click="emit('back')"
    >
      {{ t("auth.back") }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ nextLabel: string; loading?: boolean; loadingLabel?: string }>();
const emit = defineEmits<{ back: [] }>();
const { t } = useI18n();
</script>
