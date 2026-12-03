<template>
  <!-- Three-step progress rail for the booking flow. On the confirmation page
       every step is complete, so each node shows a teal check; connectors fill
       teal too. Logical order (details → payment → confirmation) renders
       right-to-left correctly in RTL because flex follows the document dir. -->
  <ol class="flex items-center justify-center gap-2 sm:gap-3">
    <template v-for="(step, i) in steps" :key="step">
      <li class="flex items-center gap-2">
        <span
          class="flex h-7 w-7 items-center justify-center rounded-full bg-primary-deep text-white"
        >
          <AppIcon :path="mdiCheck" :size="16" />
        </span>
        <span class="whitespace-nowrap text-sm font-semibold text-primary-deep">
          {{ t(`checkout.confirmed.steps.${step}`) }}
        </span>
      </li>
      <span
        v-if="i < steps.length - 1"
        class="h-0.5 w-8 shrink-0 bg-primary-deep sm:w-16"
        aria-hidden="true"
      />
    </template>
  </ol>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

const { t } = useI18n();

// Fixed order; the confirmation screen always shows all three done.
const steps = ["details", "payment", "confirmation"] as const;
</script>
