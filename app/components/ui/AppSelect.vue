<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="id" class="text-sm font-medium text-fg">
      {{ label }}
    </label>

    <div class="relative">
      <select
        :id="id"
        v-model="value"
        v-bind="$attrs"
        :aria-invalid="hasError || undefined"
        class="w-full appearance-none rounded-control border bg-surface px-3.5 py-2.5 pe-10 text-fg outline-none transition focus:border-primary focus:shadow-focus-teal disabled:cursor-not-allowed disabled:opacity-60"
        :class="[
          hasError ? 'border-danger' : 'border-border',
          isEmpty ? 'text-fg-muted' : 'text-fg',
        ]"
      >
        <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
        <option
          v-for="item in normalizedItems"
          :key="String(item.value)"
          :value="item.value"
        >
          {{ item.title }}
        </option>
      </select>

      <span
        class="pointer-events-none absolute inset-y-0 end-0 flex items-center pe-3 text-fg-muted"
      >
        <AppIcon :path="mdiChevronDown" :size="20" />
      </span>
    </div>

    <p v-if="hasError" class="text-xs text-danger-deep">{{ errorMessage }}</p>
    <p v-else-if="hint" class="text-xs text-fg-muted">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
import { useField } from "vee-validate";
import { mdiChevronDown } from "@mdi/js";

defineOptions({ inheritAttrs: false });

type Item = Record<string, unknown> | string | number;

const props = withDefaults(
  defineProps<{
    name: string;
    items?: Item[];
    /** Key to read the option label from (for object items). */
    itemTitle?: string;
    /** Key to read the option value from (for object items). */
    itemValue?: string;
    label?: string;
    placeholder?: string;
    hint?: string;
  }>(),
  { items: () => [], itemTitle: "name", itemValue: "id" }
);

const id = useId();
const { value, errorMessage } = useField<string | number>(() => props.name);
const hasError = computed(() => !!errorMessage.value);
const isEmpty = computed(() => value.value === "" || value.value == null);

const normalizedItems = computed(() =>
  props.items.map((item) =>
    typeof item === "object" && item !== null
      ? { title: item[props.itemTitle], value: item[props.itemValue] }
      : { title: item, value: item }
  )
);
</script>
