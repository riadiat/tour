<template>
  <label class="relative block w-full lg:w-[280px]">
    <span class="sr-only">{{ placeholder }}</span>
    <AppIcon
      :path="mdiMagnify"
      :size="18"
      class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-fg-subtle"
    />
    <input
      :value="modelValue"
      type="search"
      :placeholder="placeholder"
      class="w-full rounded-[10px] border border-border bg-surface py-2.5 pe-3.5 ps-10 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </label>
</template>

<script setup lang="ts">
import { mdiMagnify } from "@mdi/js";

// The search box that sits beside the chip tabs on the dashboard lists.
defineProps<{ modelValue: string; placeholder: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
</script>
