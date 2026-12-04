<template>
  <!-- One white card per form section. The number leads the heading on the
       start edge (right in RTL) exactly as in the design — no reversing. -->
  <section class="rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 sm:p-6 md:p-7">
    <h2 class="flex items-baseline gap-2 text-lg font-bold text-fg sm:text-xl">
      <span class="text-primary-deep">{{ index }}.</span>
      <span>{{ title }}</span>
    </h2>

    <div class="mt-5 sm:mt-6">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  index: number;
  title: string;
}>();
</script>
