<template>
  <div class="relative">
    <select
      :id="id"
      :value="modelValue"
      class="auth-control appearance-none pe-10"
      :class="[invalid && 'is-error', !modelValue && 'text-ink-subtle']"
      :aria-invalid="invalid || undefined"
      @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option value="" disabled>{{ placeholder }}</option>
      <option v-for="o in normalized" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
    <span class="pointer-events-none absolute inset-y-0 end-0 flex items-center pe-3 text-ink-muted">
      <AppIcon :path="mdiChevronDown" :size="20" />
    </span>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronDown } from "@mdi/js";
import type { Option } from "~/types";

const props = defineProps<{
  modelValue: string;
  /** Either plain labels (value === label) or `{value, label}` from the API. */
  options: readonly (string | Option)[];
  placeholder?: string;
  id?: string;
  invalid?: boolean;
}>();

const emit = defineEmits<{ "update:modelValue": [string] }>();

const normalized = computed<Option[]>(() =>
  props.options.map((o) => (typeof o === "string" ? { value: o, label: o } : o))
);
</script>
