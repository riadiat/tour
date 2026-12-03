<template>
  <!-- Centered intro: pill badge, headline, lede. Genuinely centered in the
       Figma design (not end-aligned), so text-center is faithful here. -->
  <header class="flex flex-col items-center gap-4 text-center">
    <span
      class="inline-flex items-center gap-2 rounded-full bg-accent/10 px-4 py-1.5 text-sm font-semibold text-accent-deep"
    >
      <AppIcon :path="mdiCreation" :size="16" />
      {{ t("plan.hero.badge") }}
    </span>

    <h1 class="text-3xl font-bold leading-tight text-fg sm:text-4xl md:text-[2.75rem]">
      {{ t("plan.hero.title") }}
    </h1>

    <p class="max-w-2xl text-base leading-relaxed text-fg-muted md:text-lg">
      {{ t("plan.hero.subtitle") }}
    </p>
  </header>
</template>

<script setup lang="ts">
import { mdiCreation } from "@mdi/js";

const { t } = useI18n();
</script>
