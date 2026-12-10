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
        class="inline-flex items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        :class="chipClass(f.key === modelValue)"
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
    /** Pill size: compact `sm` (city pages) or the larger home-page `md`. */
    size?: "sm" | "md";
  }>(),
  { tone: "dark", size: "sm" }
);

const emit = defineEmits<{ "update:modelValue": [key: string] }>();

// Literal class strings so Tailwind's JIT keeps them.
const TONE = {
  dark: "border-primary-darkest bg-primary-darkest text-white",
  brand: "border-primary-fill bg-primary-fill text-white",
} as const;

// `md` follows the Figma partners chips: 18×9 padding, 15px, regular weight
// with an extra-bold selected pill.
const SIZE = {
  sm: { base: "px-4 py-2 text-sm font-semibold", selected: "", idle: "text-fg-muted" },
  md: { base: "px-[18px] py-[9px] text-ui", selected: "font-extrabold", idle: "font-normal text-fg" },
} as const;

const IDLE = "border-border bg-surface hover:border-primary hover:text-primary-deep";

function chipClass(selected: boolean) {
  const size = SIZE[props.size];
  return [size.base, selected ? [TONE[props.tone], size.selected] : [IDLE, size.idle]];
}
</script>
