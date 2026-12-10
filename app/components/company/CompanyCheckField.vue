<template>
  <fieldset>
    <legend v-if="label" class="mb-3 text-sm font-medium text-fg">{{ label }}</legend>

    <div class="grid grid-cols-1 gap-x-6 gap-y-3 min-[420px]:grid-cols-2 md:grid-cols-3">
      <label
        v-for="opt in options"
        :key="opt.value"
        class="inline-flex cursor-pointer items-center gap-2.5 text-sm text-fg"
      >
        <input
          type="checkbox"
          class="peer sr-only"
          :checked="selected.includes(opt.value)"
          @change="toggle(opt.value)"
        />
        <span
          class="grid size-[18px] shrink-0 place-items-center rounded border border-fg-subtle/60 text-white transition peer-checked:border-primary-fill peer-checked:bg-primary-fill peer-focus-visible:shadow-focus-teal"
        >
          <AppIcon v-if="selected.includes(opt.value)" :path="mdiCheck" :size="14" />
        </span>
        {{ opt.label }}
      </label>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";
import { useField } from "vee-validate";
import type { ChoiceOption } from "~/types/company";

// Checkbox grid bound to a vee-validate string[] field.
const props = defineProps<{
  name: string;
  options: ChoiceOption[];
  label?: string;
}>();

const { value } = useField<string[]>(() => props.name);
const selected = computed(() => value.value ?? []);

function toggle(v: string) {
  value.value = selected.value.includes(v)
    ? selected.value.filter((x) => x !== v)
    : [...selected.value, v];
}
</script>
