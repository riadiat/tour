<template>
  <!-- Centered intro — genuinely centered in the design (not end-aligned). -->
  <header class="flex flex-col items-center gap-3 text-center">
    <h1 class="text-3xl font-bold leading-tight text-fg sm:text-4xl">
      {{ t("request.hero.title") }}
    </h1>
    <p class="max-w-2xl text-base leading-relaxed text-fg-muted md:text-lg">
      {{ t("request.hero.subtitle") }}
    </p>
  </header>
</template>

<script setup lang="ts">
const { t } = useI18n();
</script>
