<template>
  <!-- Shared section header: title + subtitle lead on the start edge; an
       optional action (e.g. a "view all" link) trails on the end edge via
       `justify-between` — natural flow, never forced end-alignment. -->
  <div class="flex items-start justify-between gap-4">
    <div class="flex flex-col gap-2 text-start">
      <h2 class="text-2xl font-bold text-fg md:text-3xl lg:text-4xl">
        {{ title }}
      </h2>
      <p v-if="subtitle" class="text-base text-fg-muted md:text-lg">
        {{ subtitle }}
      </p>
    </div>

    <div v-if="$slots.actions" class="mt-1 shrink-0">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>();
</script>
