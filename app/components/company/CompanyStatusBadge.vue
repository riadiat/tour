<template>
  <span
    class="inline-flex items-center gap-1 whitespace-nowrap rounded-surface px-2 py-0.5 text-xs font-bold"
    :class="toneClass"
  >
    <AppIcon v-if="icon" :path="icon" :size="13" />
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup lang="ts">
// Soft status pill used across the dashboard (request / booking / traveler /
// payment state). Tints derive from brand tokens so both themes read well.
import type { BadgeTone } from "~/types/company";

const props = withDefaults(
  defineProps<{
    label?: string;
    tone?: BadgeTone;
    icon?: string;
  }>(),
  { tone: "neutral" }
);

const TONES: Record<BadgeTone, string> = {
  success: "bg-success/10 text-success-deep",
  danger: "bg-danger/10 text-danger-deep",
  warning: "bg-warning/15 text-accent-deep",
  info: "bg-info/10 text-info-deep",
  accent: "bg-accent/10 text-accent-deep",
  teal: "bg-primary/10 text-primary-deep",
  purple: "bg-plum/10 text-plum-deep",
  neutral: "bg-surface-muted text-fg",
};

const toneClass = computed(() => TONES[props.tone]);
</script>
