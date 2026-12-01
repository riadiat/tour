<template>
  <!-- Named 3-step progress. In RTL the first step renders on the start (right)
       side naturally — no reordering. -->
  <ol class="flex items-start">
    <template v-for="(label, i) in steps" :key="i">
      <li class="flex w-20 shrink-0 flex-col items-center gap-2 sm:w-24">
        <span
          class="flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold transition"
          :class="i + 1 < current
            ? 'border-primary bg-primary text-white'
            : i + 1 === current
              ? 'border-primary bg-white text-primary-deep ring-4 ring-primary/15'
              : 'border-[#e5e7eb] bg-white text-[#98a2b3]'"
        >
          <AppIcon v-if="i + 1 < current" :path="mdiCheck" :size="16" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span
          class="text-center text-[11px] font-semibold leading-tight sm:text-xs"
          :class="i + 1 <= current ? 'text-[#101828]' : 'text-[#98a2b3]'"
        >
          {{ label }}
        </span>
      </li>
      <span
        v-if="i < steps.length - 1"
        class="mt-4 h-0.5 flex-1 rounded-full transition"
        :class="i + 1 < current ? 'bg-primary' : 'bg-[#e5e7eb]'"
      />
    </template>
  </ol>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

defineProps<{
  steps: string[];
  /** 1-based index of the active step. */
  current: number;
}>();
</script>
