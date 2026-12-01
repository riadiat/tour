<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="opt in normalized"
      :key="opt.value"
      type="button"
      class="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      :class="isSelected(opt.value)
        ? 'border-primary bg-[#e8f7f6] text-primary-deep'
        : 'border-[#d0d5dd] bg-white text-[#344054] hover:border-primary/50'"
      :aria-pressed="isSelected(opt.value)"
      @click="toggle(opt.value)"
    >
      <AppIcon v-if="isSelected(opt.value)" :path="mdiCheck" :size="14" class="shrink-0" />
      {{ opt.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";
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
