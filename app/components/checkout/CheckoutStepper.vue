<template>
  <!-- Three-step progress rail for the booking flow (details → payment →
       confirmation). Completed steps show a teal check and teal connectors;
       the rest stay grey with their number. Flex follows the document dir, so
       the order reads right-to-left in RTL. -->
  <ol class="flex items-center justify-center gap-2 sm:gap-3">
    <template v-for="(step, i) in steps" :key="step">
      <li class="flex items-center gap-2" :aria-current="i === done ? 'step' : undefined">
        <span
          class="flex h-[30px] w-[30px] items-center justify-center rounded-full text-meta font-bold"
          :class="i < done ? 'bg-primary-fill text-white' : 'bg-surface-muted text-fg-muted'"
        >
          <AppIcon v-if="i < done" :path="mdiCheck" :size="16" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span
          class="whitespace-nowrap text-sm font-semibold"
          :class="i < done ? 'text-primary-deep' : 'text-fg-muted'"
        >
          {{ t(`checkout.confirmed.steps.${step}`) }}
        </span>
      </li>
      <span
        v-if="i < steps.length - 1"
        class="h-0.5 w-8 shrink-0 sm:w-20"
        :class="i < done - 1 ? 'bg-primary-deep' : 'bg-border'"
        aria-hidden="true"
      />
    </template>
  </ol>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

// How many steps are complete (3 on a confirmed booking, 1 while payment is pending).
withDefaults(defineProps<{ done?: number }>(), { done: 3 });

const { t } = useI18n();

const steps = ["details", "payment", "confirmation"] as const;
</script>
