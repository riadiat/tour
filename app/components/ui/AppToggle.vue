<template>
  <label class="inline-flex min-h-11 cursor-pointer items-center gap-3">
    <button
      type="button"
      role="switch"
      :aria-checked="modelValue"
      :aria-label="label ? undefined : ariaLabel"
      :disabled="disabled"
      class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition before:absolute before:-inset-y-2.5 before:inset-x-0 before:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-60"
      :class="modelValue ? 'bg-primary-fill' : 'bg-fg-muted/60'"
      @click="toggle"
    >
      <span
        class="inline-block h-5 w-5 transform rounded-full bg-white shadow transition ltr:translate-x-0.5 rtl:-translate-x-0.5"
        :class="
          modelValue ? 'ltr:translate-x-[22px] rtl:-translate-x-[22px]' : ''
        "
      />
    </button>
    <span v-if="label" class="text-sm text-fg">{{ label }}</span>
  </label>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean;
  label?: string;
  /** Accessible name when the visible label lives outside the switch. */
  ariaLabel?: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{ "update:modelValue": [value: boolean] }>();

function toggle() {
  if (props.disabled) return;
  emit("update:modelValue", !props.modelValue);
}
</script>
