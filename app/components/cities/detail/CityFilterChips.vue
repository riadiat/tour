<template>
  <!-- Horizontal, wrapping filter pills. Selected key is two-way bound; chips
       flow from the start edge, so the active one sits on the start (right in
       RTL) exactly as designed. -->
  <ul class="flex flex-wrap gap-2.5" role="tablist">
    <li v-for="f in filters" :key="f.key">
      <button
        type="button"
        role="tab"
        :aria-selected="f.key === modelValue"
        class="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        :class="
          f.key === modelValue
            ? selectedClass
            : 'border border-border bg-surface text-fg-muted hover:border-primary hover:text-primary'
        "
        @click="emit('update:modelValue', f.key)"
      >
        {{ f.label }}
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { CityFilter } from "~/composables/useCityDetail";

const props = withDefaults(
  defineProps<{
    filters: CityFilter[];
    modelValue: string;
    /** Selected-pill colour: deep teal (default) or brand teal. */
    tone?: "dark" | "brand";
  }>(),
  { tone: "dark" }
);

defineEmits<{ "update:modelValue": [key: string] }>();

const selectedClass = computed(() =>
  props.tone === "brand"
    ? "bg-primary text-white"
    : "bg-primary-darkest text-white"
);
</script>
