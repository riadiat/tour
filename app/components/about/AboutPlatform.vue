<template>
  <section
    id="journey"
    class="overflow-hidden bg-bg py-16 md:py-24"
    aria-labelledby="about-platform-title"
  >
    <div class="mx-auto grid max-w-container items-center gap-12 px-4 md:grid-cols-2 md:px-8 lg:px-12">
      <!-- Media (visual side) -->
      <div class="order-1 flex justify-center">
        <div
          class="relative flex aspect-[4/3] w-full max-w-lg items-center justify-center rounded-3xl bg-gradient-to-br from-primary/15 to-primary-deep/15 ring-1 ring-primary/20"
        >
          <AppIcon :path="mdiMapMarkerRadius" :size="120" class="text-primary" />
          <span class="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-accent/20 blur-2xl" aria-hidden="true" />
        </div>
      </div>

      <!-- Text -->
      <div class="order-2 text-center md:text-start">
        <h2 id="about-platform-title" class="flex flex-col gap-1 text-3xl font-bold leading-tight md:text-5xl">
          <span class="text-fg">{{ t("about.platform.title_leading") }}</span>
          <span class="text-primary-deep">{{ t("about.platform.title_accent") }}</span>
        </h2>

        <p class="mt-7 text-lg leading-8 text-fg-muted">{{ t("about.platform.lede_1") }}</p>
        <p class="mt-4 text-lg leading-8 text-fg-muted">{{ t("about.platform.lede_2") }}</p>

        <NuxtLink
          :to="localePath('/tours')"
          class="mt-6 inline-flex items-center gap-2 font-bold text-primary-deep transition hover:gap-3"
        >
          {{ t("about.platform.cta") }}
          <AppIcon :path="mdiArrowLeft" :size="20" class="ltr:rotate-180" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiMapMarkerRadius, mdiArrowLeft } from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();
</script>
