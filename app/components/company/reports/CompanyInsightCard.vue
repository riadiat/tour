<template>
  <article class="rounded-card p-5" :class="tone === 'success' ? 'bg-primary/10' : 'bg-accent/10'">
    <h3 class="flex items-center gap-2 font-bold text-fg">
      <AppIcon :path="icon" :size="20" :class="tone === 'success' ? 'text-primary-deep' : 'text-accent'" />
      {{ title }}
    </h3>
    <p class="mt-2 text-sm leading-6 text-fg">{{ body }}</p>
  </article>
</template>

<script setup lang="ts">
import type { ReportInsight } from "~/types/company";

// Highlight card under the reports table (best performer / needs attention).
defineProps<Pick<ReportInsight, "tone" | "icon" | "title" | "body">>();
</script>
