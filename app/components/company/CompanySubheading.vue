<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h3 class="flex items-center gap-2 text-[15px] font-bold text-fg">
      <AppIcon v-if="icon" :path="icon" :size="18" class="text-fg-muted" />
      {{ title }}
    </h3>
    <button
      v-if="action"
      type="button"
      class="inline-flex items-center gap-1.5 rounded-surface bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent-deep transition hover:bg-accent/15"
      @click="emit('action')"
    >
      <AppIcon :path="mdiMagnify" :size="14" />
      {{ action }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { mdiMagnify } from "@mdi/js";

// Group heading inside a form section, with an optional "find a partner" action.
defineProps<{ title: string; icon?: string; action?: string }>();
const emit = defineEmits<{ action: [] }>();
</script>
