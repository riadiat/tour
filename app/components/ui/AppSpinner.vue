<template>
  <!-- Inline busy indicator for buttons; inherits the text colour. Decorative:
       the button's own text ("Sending…") carries the meaning for screen readers. -->
  <svg
    class="animate-spin motion-reduce:animate-none"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.3" stroke-width="3" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 18 });
</script>
