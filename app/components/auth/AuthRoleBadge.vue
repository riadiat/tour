<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
    :class="tone === 'company' ? 'bg-primary/10 text-primary-deep' : 'bg-accent/10 text-accent-deep'"
  >
    <span
      class="h-1.5 w-1.5 rounded-full"
      :class="tone === 'company' ? 'bg-primary-fill' : 'bg-accent-fill'"
    />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
defineProps<{
  label: string;
  tone?: "guide" | "company";
}>();
</script>
