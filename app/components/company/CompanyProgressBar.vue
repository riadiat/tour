<template>
  <div
    class="h-1.5 w-full overflow-hidden rounded-full"
    :class="muted ? 'bg-surface-muted' : 'bg-primary/10'"
    role="progressbar"
    :aria-valuenow="value"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <!-- Full-width fill scaled from the start edge: transform-only, so the
         change animates on the compositor instead of re-laying out. -->
    <div
      class="h-full w-full transition-transform duration-500 ease-state ltr:origin-left rtl:origin-right"
      :class="barClass"
      :style="{ transform: `scaleX(${clamped / 100})` }"
    />
  </div>
</template>

<script setup lang="ts">
// Thin horizontal meter. Fill grows from the start edge in either direction.
type Tone = "deep" | "primary" | "warning" | "info";

const props = withDefaults(
  defineProps<{ value: number; tone?: Tone; /** Neutral grey track instead of the teal tint. */ muted?: boolean }>(),
  { tone: "primary", muted: false }
);

const TONES: Record<Tone, string> = {
  deep: "bg-primary-deep",
  primary: "bg-primary",
  warning: "bg-warning",
  info: "bg-info",
};

const clamped = computed(() => Math.min(100, Math.max(0, props.value)));
const barClass = computed(() => TONES[props.tone]);
</script>
