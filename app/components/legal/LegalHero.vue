<template>
  <section
    class="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-gradient-to-br from-primary-deep via-primary to-primary-deep text-center text-white md:min-h-[320px]"
  >
    <!-- Soft centered highlight -->
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_50%_45%,rgba(255,255,255,0.16),transparent_60%)]"
      aria-hidden="true"
    />

    <div class="relative flex flex-col items-center gap-4 px-6 py-12">
      <h1 class="text-3xl font-bold drop-shadow-md md:text-5xl">{{ title }}</h1>
      <span class="block h-1 w-16 rounded-full bg-accent" aria-hidden="true" />
      <p v-if="subtitle" class="text-white/90">{{ subtitle }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  subtitle?: string;
}>();
</script>
