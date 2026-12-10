<template>
  <!-- Four-step progress. Steps flow in document order so step 1 lands on the
       start edge (right in RTL); the numbered badge leads each label, and the
       connectors sit between — no reversing. Wraps on small screens; the
       connectors only show once there's room for a single row. -->
  <ol class="flex flex-wrap items-center justify-center gap-x-3 gap-y-3">
    <template v-for="(label, i) in steps" :key="i">
      <li class="flex items-center gap-2">
        <span
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition"
          :class="
            i === active
              ? 'bg-primary-fill text-white'
              : 'bg-surface-muted text-fg-muted'
          "
        >
          {{ i + 1 }}
        </span>
        <span
          class="text-sm font-semibold transition"
          :class="i === active ? 'text-primary-deep' : 'text-fg-muted'"
        >
          {{ label }}
        </span>
      </li>

      <span
        v-if="i < steps.length - 1"
        class="hidden h-px w-8 shrink-0 bg-border lg:block"
        aria-hidden="true"
      />
    </template>
  </ol>
</template>

<script setup lang="ts">
const { steps } = useTripRequest();

// The request form is always step 1 of the four-step journey.
const active = 0;
</script>
