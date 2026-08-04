<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="path" />
  </svg>
</template>

<script setup lang="ts">
// Renders a single MDI path as inline SVG. Import path constants from
// `@mdi/js` (e.g. `import { mdiMenu } from "@mdi/js"`) and pass as `path`.
// Keeps icons tree-shakeable — no webfont, only the glyphs actually used.
withDefaults(
  defineProps<{
    path: string;
    size?: number | string;
  }>(),
  { size: 24 }
);
</script>
