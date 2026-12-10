<template>
  <!-- Top-level experience types. Big icon cards that flow from the start edge;
       the active one is filled deep-teal. On narrow screens they wrap into a
       grid (natural flow, never forced end-alignment). -->
  <ul
    class="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-7"
    role="tablist"
    :aria-label="ariaLabel"
  >
    <li v-for="type in types" :key="type.key">
      <button
        type="button"
        role="tab"
        :aria-selected="type.key === modelValue"
        class="flex w-full flex-col items-center justify-center gap-2 rounded-card border px-3 py-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        :class="
          type.key === modelValue
            ? 'border-transparent bg-primary-darkest text-white shadow-card'
            : 'border-border bg-surface text-fg-muted hover:border-primary hover:text-primary-deep'
        "
        @click="emit('update:modelValue', type.key)"
      >
        <AppIcon :path="type.icon" :size="26" />
        <span>{{ type.label }}</span>
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { ExpType } from "~/composables/useCityExperiences";

defineProps<{
  types: ExpType[];
  modelValue: string;
  ariaLabel?: string;
}>();

defineEmits<{ "update:modelValue": [key: string] }>();
</script>
