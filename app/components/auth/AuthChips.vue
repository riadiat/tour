<template>
  <div class="flex flex-wrap gap-2">
    <AppChip
      v-for="opt in normalized"
      :key="opt.value"
      :selected="isSelected(opt.value)"
      @click="toggle(opt.value)"
    >
      {{ opt.label }}
    </AppChip>
  </div>
</template>

<script setup lang="ts">
import type { Option } from "~/types";

const props = withDefaults(
  defineProps<{
    /** Either plain labels (value === label) or `{value, label}` from the API. */
    options: readonly (string | Option)[];
    /** string for single-select, string[] for multi-select. */
    modelValue: string | string[];
    multiple?: boolean;
    /** Max selections in multi-select mode. */
    max?: number;
  }>(),
  { multiple: false }
);

const emit = defineEmits<{ "update:modelValue": [string | string[]] }>();

const normalized = computed<Option[]>(() =>
  props.options.map((o) => (typeof o === "string" ? { value: o, label: o } : o))
);

function isSelected(value: string) {
  return props.multiple
    ? (props.modelValue as string[]).includes(value)
    : props.modelValue === value;
}

function toggle(value: string) {
  if (!props.multiple) {
    emit("update:modelValue", props.modelValue === value ? "" : value);
    return;
  }
  const current = props.modelValue as string[];
  if (current.includes(value)) {
    emit("update:modelValue", current.filter((v) => v !== value));
  } else {
    if (props.max && current.length >= props.max) return;
    emit("update:modelValue", [...current, value]);
  }
}
</script>
