<template>
  <div
    class="flex flex-col items-center gap-2.5 rounded-panel border border-border bg-surface p-6 text-center"
  >
    <!-- Avatar: a flat brand disc carrying the member's initial (design shows
         no photo). -->
    <div
      class="flex size-20 items-center justify-center rounded-full bg-primary-fill text-2xl font-bold text-white"
    >
      {{ initial }}
    </div>

    <p class="text-lg font-bold text-primary-darkest">{{ user.name }}</p>
    <p v-if="user.phone" class="text-meta text-fg-muted" dir="ltr">{{ user.phone }}</p>

    <span
      v-if="user.badge"
      class="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-deep"
    >
      {{ user.badge }}
    </span>
  </div>
</template>

<script setup lang="ts">
import type { ProfileUser } from "~/composables/useProfile";

const props = defineProps<{ user: ProfileUser }>();

const initial = computed(() => props.user.name.trim().charAt(0));
</script>
