<template>
  <div class="flex flex-wrap items-center gap-2">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      class="inline-flex items-center gap-1.5 py-2 text-sm font-semibold transition"
      :class="[
        shape === 'rounded' ? 'rounded-[10px] px-3.5' : 'rounded-full px-4',
        opt.value === modelValue
          ? 'bg-primary-darkest text-white'
          : 'border border-border bg-surface text-fg hover:border-primary hover:text-primary-deep',
      ]"
      @click="emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
      <span
        v-if="opt.badge"
        class="text-xs font-bold"
        :class="opt.value === modelValue ? 'text-white/80' : 'text-fg-muted'"
      >
        ({{ opt.badge }})
      </span>
    </button>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
// Rounded segmented tabs used for request filters and report periods. The
// active chip is the deep-teal fill from the design. Generic over the value
// union so a typed filter (e.g. `ReportPeriod`) round-trips without casts.
export interface ChipTab<V extends string = string> {
  value: V;
  label: string;
  badge?: string | number;
}

withDefaults(
  defineProps<{
    modelValue: T;
    options: ChipTab<T>[];
    /** `pill` (default) or `rounded` (10px corners, e.g. guide assignments). */
    shape?: "pill" | "rounded";
  }>(),
  { shape: "pill" }
);

const emit = defineEmits<{ "update:modelValue": [value: T] }>();
</script>
