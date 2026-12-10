<template>
  <fieldset class="flex flex-col gap-2">
    <legend v-if="label" class="mb-1 text-sm font-medium text-fg">
      {{ label }}
    </legend>

    <label
      v-for="item in normalizedItems"
      :key="String(item.value)"
      class="flex min-h-11 cursor-pointer items-center gap-2.5 text-fg"
    >
      <input
        v-model="value"
        type="radio"
        :name="name"
        :value="item.value"
        class="peer sr-only"
      />
      <span
        class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-fg-muted/60 transition peer-checked:border-primary-fill peer-focus-visible:shadow-focus-teal"
      >
        <span
          class="h-2.5 w-2.5 scale-0 rounded-full bg-primary-fill transition peer-checked:scale-100"
          :class="value === item.value && 'scale-100'"
        />
      </span>
      <span class="text-sm">{{ item.title }}</span>
    </label>

    <p v-if="hasError" class="text-xs text-danger-deep">{{ errorMessage }}</p>
  </fieldset>
</template>

<script setup lang="ts">
import { useField } from "vee-validate";

type Item = Record<string, unknown> | string | number;

const props = withDefaults(
  defineProps<{
    name: string;
    items?: Item[];
    itemTitle?: string;
    itemValue?: string;
    label?: string;
  }>(),
  { items: () => [], itemTitle: "title", itemValue: "value" }
);

const { value, errorMessage } = useField<string | number | boolean>(
  () => props.name
);
const hasError = computed(() => !!errorMessage.value);

const normalizedItems = computed(() =>
  props.items.map((item) =>
    typeof item === "object" && item !== null
      ? { title: item[props.itemTitle], value: item[props.itemValue] }
      : { title: item, value: item }
  )
);
</script>
