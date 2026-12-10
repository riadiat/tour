<template>
  <!-- Title on the start edge, the "see all" link on the end. -->
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <header class="flex items-center justify-between gap-3">
      <h2 class="text-lg font-bold text-fg">{{ title }}</h2>
      <NuxtLink v-if="linkTo" :to="linkTo" class="text-sm font-semibold text-primary-deep transition hover:text-primary-deep">
        {{ linkLabel }}
      </NuxtLink>
    </header>
    <slot />
  </section>
</template>

<script setup lang="ts">
// Dashboard card: a heading plus an optional link on the end edge.
defineProps<{ title: string; linkLabel?: string; linkTo?: string }>();
</script>
