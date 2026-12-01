<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
    :class="tone === 'company' ? 'bg-[#e3f5f4] text-[#0f766e]' : 'bg-[#fdeee6] text-[#c2571f]'"
  >
    <span
      class="h-1.5 w-1.5 rounded-full"
      :class="tone === 'company' ? 'bg-[#0f766e]' : 'bg-[#c2571f]'"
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
