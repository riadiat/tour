<template>
  <div
    class="flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium leading-6"
    :class="toneClass"
  >
    <AppIcon :path="icon ?? defaultIcon" :size="18" class="mt-0.5 shrink-0" />
    <p><slot /></p>
  </div>
</template>

<script setup lang="ts">
import {
  mdiInformationOutline,
  mdiAlertOutline,
  mdiCheckCircleOutline,
  mdiLockOutline,
} from "@mdi/js";

// Soft inline banner for the contextual hints that close most screens
// (privacy notes, payout timing, matching tips…).
type Tone = "info" | "warning" | "success" | "neutral";

const props = withDefaults(
  defineProps<{
    tone?: Tone;
    icon?: string;
  }>(),
  { tone: "info" }
);

const TONES: Record<Tone, string> = {
  info: "bg-info/10 text-info-deep",
  warning: "bg-warning/10 text-[rgb(var(--c-accent-deep))]",
  success: "bg-success/10 text-success-deep",
  neutral: "bg-surface-muted text-fg-muted",
};

const DEFAULT_ICONS: Record<Tone, string> = {
  info: mdiInformationOutline,
  warning: mdiAlertOutline,
  success: mdiCheckCircleOutline,
  neutral: mdiLockOutline,
};

const toneClass = computed(() => TONES[props.tone]);
const defaultIcon = computed(() => DEFAULT_ICONS[props.tone]);
</script>
