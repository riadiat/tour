<template>
  <div class="flex flex-col gap-0.5 rounded-card border border-border bg-surface px-5 py-4">
    <p v-if="label" class="text-meta text-fg-muted">{{ label }}</p>
    <p class="text-2xl font-bold leading-tight" :class="valueClass">
      <slot name="value">{{ value }}</slot>
    </p>
    <p v-if="caption" class="text-xs text-fg-muted" :class="captionClass">{{ caption }}</p>
  </div>
</template>

<script setup lang="ts">
// A KPI tile: optional top label, a large toned value, optional caption.
// (Requests omits the label; payments/reports use all three.)
import type { StatTone } from "~/types/company";

const props = withDefaults(
  defineProps<{
    value?: string;
    label?: string;
    caption?: string;
    tone?: StatTone;
    /** Extra classes for the caption (e.g. a larger muted caption). */
    captionClass?: string;
  }>(),
  { tone: "default" }
);

const TONES: Record<StatTone, string> = {
  teal: "text-primary-deep",
  purple: "text-plum-deep",
  success: "text-success-deep",
  info: "text-info-deep",
  accent: "text-accent-deep",
  danger: "text-danger-deep",
  default: "text-fg",
};

const valueClass = computed(() => TONES[props.tone]);
</script>
