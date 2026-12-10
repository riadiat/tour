<template>
  <!-- A single selectable pill. Direction-agnostic: logical flow keeps the
       check icon leading the label correctly in both RTL and LTR. -->
  <button
    type="button"
    :aria-pressed="selected"
    class="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-1 focus-visible:ring-offset-surface"
    :class="
      selected
        ? 'border-primary bg-primary/10 text-primary-deep'
        : 'border-border bg-surface text-fg-muted hover:border-primary/40 hover:text-fg'
    "
  >
    <AppIcon v-if="selected" :path="mdiCheck" :size="15" class="shrink-0" />
    <span>{{ label }}</span>
  </button>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

defineProps<{
  label: string;
  selected?: boolean;
}>();
</script>
