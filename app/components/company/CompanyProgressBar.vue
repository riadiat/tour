<template>
  <div
    class="h-1.5 w-full overflow-hidden rounded-full bg-primary/10"
    role="progressbar"
    :aria-valuenow="value"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div class="h-full rounded-full transition-[width] duration-500" :class="barClass" :style="{ width: `${clamped}%` }" />
  </div>
</template>

<script setup lang="ts">
// Thin horizontal meter. Fill grows from the start edge in either direction.
type Tone = "deep" | "primary" | "warning";

const props = withDefaults(defineProps<{ value: number; tone?: Tone }>(), { tone: "primary" });

const TONES: Record<Tone, string> = {
  deep: "bg-primary-deep",
  primary: "bg-primary",
  warning: "bg-warning",
};

const clamped = computed(() => Math.min(100, Math.max(0, props.value)));
const barClass = computed(() => TONES[props.tone]);
</script>
