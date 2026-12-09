<template>
  <!-- Text leads on the start edge, the control trails on the end. -->
  <div class="flex items-center justify-between gap-3">
    <div class="min-w-0">
      <p class="text-sm font-bold text-fg">{{ title }}</p>
      <p v-if="description" class="mt-0.5 text-xs text-fg-muted">{{ description }}</p>
    </div>
    <div class="shrink-0">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; description?: string }>();
</script>
