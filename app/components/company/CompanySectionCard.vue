<template>
  <section class="rounded-card border border-border bg-surface p-5 shadow-card md:p-6">
    <header
      v-if="title || $slots.title || $slots.actions"
      class="mb-4 flex flex-wrap items-start justify-between gap-3"
    >
      <div class="min-w-0">
        <h2 v-if="title" class="text-lg font-bold text-fg">
          <span v-if="index" class="text-fg">{{ index }}. </span>{{ title }}
        </h2>
        <slot v-else name="title" />
        <p v-if="subtitle" class="mt-1 text-sm text-fg-muted">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
        <slot name="actions" />
      </div>
    </header>

    <slot />
  </section>
</template>

<script setup lang="ts">
// Generic white card with an optional numbered/titled header — the building
// block for every form section and table wrapper on the dashboard.
defineProps<{
  title?: string;
  subtitle?: string;
  /** Leading section number ("1", "2"…) rendered before the title. */
  index?: number | string;
}>();
</script>
