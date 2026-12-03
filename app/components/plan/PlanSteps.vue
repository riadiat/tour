<template>
  <!-- Four-step process. Steps flow in document order so step 1 lands on the
       start edge (right in RTL); within each, the text leads and the numbered
       badge trails on the end side — exactly as in the design, no reversing. -->
  <ol class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <li
      v-for="(step, i) in steps"
      :key="i"
      class="flex items-center justify-between gap-3"
    >
      <div class="flex flex-col text-start">
        <span class="text-base font-bold text-fg">{{ step.title }}</span>
        <span class="text-sm text-fg-muted">{{ step.sub }}</span>
      </div>
      <span
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary-deep"
        aria-hidden="true"
      >
        {{ i + 1 }}
      </span>
    </li>
  </ol>
</template>

<script setup lang="ts">
const { steps } = usePlanner();
</script>
