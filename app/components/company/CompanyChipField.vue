<template>
  <fieldset class="flex flex-col gap-2">
    <legend v-if="label" class="mb-2 text-sm font-medium text-fg">{{ label }}</legend>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        class="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition"
        :class="chipClass(isSelected(opt.value))"
        :aria-pressed="isSelected(opt.value)"
        :disabled="!isSelected(opt.value) && atMax"
        @click="toggle(opt.value)"
      >
        <AppIcon v-if="check && isSelected(opt.value) && variant === 'soft'" :path="mdiCheck" :size="14" />
        {{ opt.label }}
      </button>
      <slot name="append" />
    </div>

    <p v-if="errorMessage" class="text-xs text-danger">{{ errorMessage }}</p>
    <p v-else-if="hint" class="text-xs text-fg-subtle">{{ hint }}</p>
  </fieldset>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";
import { useField } from "vee-validate";
import type { ChoiceOption } from "~/types/company";

// Pill selector bound to a vee-validate field (render inside `useForm`).
// `multiple` stores a string[]; otherwise a single string. `soft` is the
// tinted ✓ chip used for taxonomies, `solid` the dark-filled one used for
// transport / meals.
const props = withDefaults(
  defineProps<{
    name: string;
    options: ChoiceOption[];
    label?: string;
    hint?: string;
    multiple?: boolean;
    /** Cap on selections when `multiple`. */
    max?: number;
    variant?: "soft" | "solid";
    /** Leading ✓ on selected soft chips. */
    check?: boolean;
  }>(),
  { multiple: false, variant: "soft", check: true }
);

const { value, errorMessage } = useField<string | string[]>(() => props.name);

const selected = computed<string[]>(() => {
  const v = value.value;
  return Array.isArray(v) ? v : v ? [v] : [];
});

const isSelected = (v: string) => selected.value.includes(v);
const atMax = computed(() => !!props.multiple && !!props.max && selected.value.length >= props.max);

function toggle(v: string) {
  if (!props.multiple) {
    value.value = v;
    return;
  }
  value.value = isSelected(v) ? selected.value.filter((x) => x !== v) : [...selected.value, v];
}

function chipClass(on: boolean) {
  if (props.variant === "solid") {
    return on
      ? "bg-primary-darkest text-white"
      : "border border-border bg-surface text-fg hover:border-primary";
  }
  return on
    ? "border border-primary bg-primary/10 text-primary-deep"
    : "border border-border bg-surface text-fg hover:border-primary disabled:cursor-not-allowed disabled:opacity-50";
}
</script>
