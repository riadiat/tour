<template>
  <span
    class="grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 font-bold text-primary-deep"
    :class="large ? 'size-16 text-2xl' : 'size-9 text-sm'"
    aria-hidden="true"
  >
    <img v-if="src" :src="src" alt="" class="size-full object-cover" loading="lazy" />
    <template v-else>{{ initialOf(name) }}</template>
  </span>
</template>

<script setup lang="ts">
// Round initial (or photo) beside a customer / reviewer / company name.
defineProps<{ name: string; src?: string; large?: boolean }>();
</script>
