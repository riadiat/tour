<template>
  <fieldset class="flex flex-col gap-2">
    <legend v-if="label" class="mb-2 text-sm font-medium text-fg">{{ label }}</legend>

    <div class="flex flex-wrap gap-2">
      <AppChip
        v-for="opt in options"
        :key="opt.value"
        :selected="isSelected(opt.value)"
        :variant="variant"
        :check="check && variant === 'soft'"
        :disabled="!isSelected(opt.value) && atMax"
        @click="toggle(opt.value)"
      >
        {{ opt.label }}
      </AppChip>
      <slot name="append" />
    </div>

    <p v-if="errorMessage" class="text-xs text-danger-deep">{{ errorMessage }}</p>
    <p v-else-if="hint" class="text-xs text-fg-muted">{{ hint }}</p>
  </fieldset>
</template>

<script setup lang="ts">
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

</script>
