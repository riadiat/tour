<template>
  <!-- Figma "Logo" card: 260×120 tile with a 220×100 contained logo. The tile
       stays white in dark mode because the exported logos carry a white
       background of their own. On hover the tile lifts, picks up a teal edge
       and a deeper shadow, and the logo eases up in scale. -->
  <div
    class="group flex aspect-[13/6] w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-white px-[7.5%] py-[4%] transition duration-300 ease-state hover:-translate-y-1 hover:border-primary/50 hover:shadow-card-hover motion-reduce:transform-none"
  >
    <img
      :src="logo"
      :alt="name"
      width="220"
      height="100"
      loading="lazy"
      decoding="async"
      class="size-full object-contain transition-transform duration-500 ease-state group-hover:scale-105 motion-reduce:transform-none"
    >
  </div>
</template>

<script setup lang="ts">
defineProps<{
  name: string;
  logo: string;
}>();
</script>
