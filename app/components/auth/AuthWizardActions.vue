<template>
  <div class="flex gap-3">
    <button
      type="button"
      class="shrink-0 rounded-xl border border-[#d0d5dd] bg-white px-6 py-3.5 text-base font-bold text-[#344054] transition hover:bg-[#f9fafb]"
      @click="emit('back')"
    >
      {{ t("auth.back") }}
    </button>
    <button
      type="submit"
      class="flex-1 rounded-xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep disabled:opacity-60"
      :disabled="loading"
    >
      {{ loading ? "…" : nextLabel }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ nextLabel: string; loading?: boolean }>();
const emit = defineEmits<{ back: [] }>();
const { t } = useI18n();
</script>
