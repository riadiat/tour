<template>
  <!-- One selectable payment method. Direction-agnostic: the radio leads on the
       start edge (right in RTL), the title/subtitle follow, and the brand chip
       is pushed to the end edge (left in RTL) with `ms-auto`. -->
  <label
    class="flex cursor-pointer items-center gap-3 rounded-card border p-4 transition"
    :class="selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'"
  >
    <input
      type="radio"
      class="sr-only"
      name="checkout-payment"
      :value="value"
      :checked="selected"
      @change="emit('select', value)"
    />

    <!-- Radio dot -->
    <span
      class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition"
      :class="selected ? 'border-primary' : 'border-fg-subtle'"
    >
      <span v-if="selected" class="h-2.5 w-2.5 rounded-full bg-primary" />
    </span>

    <!-- Title + subtitle -->
    <div class="min-w-0 text-start">
      <p class="font-bold text-fg">{{ title }}</p>
      <p class="text-sm text-fg-muted">{{ sub }}</p>
    </div>

    <!-- Brand chip -->
    <span
      class="ms-auto shrink-0 rounded-lg bg-surface-muted px-3 py-1.5 text-xs font-semibold text-fg-muted"
    >
      {{ chip }}
    </span>
  </label>
</template>

<script setup lang="ts">
defineProps<{
  value: string;
  title: string;
  sub: string;
  chip: string;
  selected: boolean;
}>();
const emit = defineEmits<{ select: [string] }>();
</script>
