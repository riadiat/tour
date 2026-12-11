<template>
  <!-- Floating launcher for the accessibility panel, on every page. It sits on
       the end edge (left in Arabic, right in English), under dialogs (z-60)
       so an open modal covers it. -->
  <button
    ref="button"
    type="button"
    class="a11y-launcher fixed bottom-5 end-5 z-50 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary-fill px-4 text-sm font-bold text-white shadow-glow-teal transition duration-200 ease-state hover:-translate-y-0.5 hover:bg-primary-fill-hover hover:shadow-glow-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:bottom-7 sm:end-7"
    :class="{ 'a11y-launcher--active': isActive }"
    :aria-expanded="panelOpen"
    aria-controls="a11y-panel"
    :aria-label="t('accessibility.open_panel')"
    @click="panelOpen = !panelOpen"
  >
    <AppIcon :path="mdiHumanHandsup" :size="20" />
    <span class="hidden sm:inline">{{ t("accessibility.button") }}</span>
  </button>
</template>

<script setup lang="ts">
import { mdiHumanHandsup } from "@mdi/js";

const { t } = useI18n();
const { panelOpen, isActive } = useAccessibility();
</script>

<style scoped>
/* A soft pulsing ring while any setting is on, so the visitor can tell the
   page is adjusted. Stops under either kind of reduced motion. */
.a11y-launcher--active::after {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: inherit;
  border: 2px solid rgb(var(--c-brand) / 0.55);
  animation: a11y-pulse 2.4s ease-in-out infinite;
  pointer-events: none;
}

@keyframes a11y-pulse {
  0%,
  100% {
    opacity: 0.55;
    transform: scale(1);
  }
  50% {
    opacity: 0;
    transform: scale(1.08);
  }
}

@media (prefers-reduced-motion: reduce) {
  .a11y-launcher--active::after {
    animation: none;
  }
}
</style>
