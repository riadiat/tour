<template>
  <ol
    class="grid gap-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-3 lg:flex lg:items-start lg:gap-0 lg:px-6"
    :aria-label="label"
  >
    <li
      v-for="(step, i) in steps"
      :key="step.key"
      class="flex items-center gap-3 lg:flex-1 lg:flex-col lg:gap-2 lg:text-center"
      :class="i < steps.length - 1 && 'lg:relative'"
      :aria-current="step.state === 'current' ? 'step' : undefined"
    >
      <!-- Connector to the next step (desktop row only). -->
      <span
        v-if="i < steps.length - 1"
        class="absolute start-[calc(50%+28px)] top-[15px] hidden h-0.5 w-[calc(100%-56px)] lg:block"
        :class="step.state === 'done' ? 'bg-primary' : 'bg-border'"
        aria-hidden="true"
      />

      <span
        class="relative grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold"
        :class="DOT[step.state]"
      >
        <AppIcon v-if="step.state === 'done'" :path="mdiCheck" :size="16" />
        <template v-else>{{ i + 1 }}</template>
      </span>

      <span class="min-w-0">
        <span class="block text-sm font-bold" :class="step.state === 'upcoming' ? 'text-fg-muted' : 'text-fg'">
          {{ step.label }}
        </span>
        <span
          v-if="step.caption"
          class="block text-xs"
          :class="step.state === 'current' ? 'text-info-deep' : 'text-fg-muted'"
        >
          {{ step.caption }}
        </span>
      </span>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";
import type { BookingStep, StepState } from "~/types/company";

// Booking lifecycle. Flows naturally with the document direction: a row on
// desktop, a compact grid below `lg`.
defineProps<{ steps: BookingStep[]; label?: string }>();

const DOT: Record<StepState, string> = {
  done: "bg-primary-fill text-white",
  current: "border-2 border-primary bg-surface text-primary-deep",
  upcoming: "bg-surface-muted text-fg-muted border border-border",
};
</script>
