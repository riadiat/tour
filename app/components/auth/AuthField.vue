<template>
  <div class="flex w-full flex-col items-stretch gap-1.5">
    <label v-if="label" :for="id" class="auth-label flex items-center gap-1">
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
      <span v-else-if="optional" class="font-normal text-[#98a2b3]">({{ t("auth.optional") }})</span>
    </label>

    <slot :id="id" :invalid="!!error" />

    <p v-if="error" class="text-xs text-danger">{{ error }}</p>
    <p v-else-if="hint" class="text-xs leading-5 text-[#6a7282]">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label?: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
}>();

const { t } = useI18n();
const id = useId();
</script>
