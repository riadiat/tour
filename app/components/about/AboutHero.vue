<template>
  <section
    class="relative isolate flex min-h-[372px] items-center overflow-hidden bg-gradient-to-b from-primary-deep to-primary py-14 text-white"
    aria-labelledby="about-hero-title"
  >
    <!-- Atmospheric blurred orbs -->
    <span
      class="pointer-events-none absolute -top-28 end-[-120px] -z-10 h-80 w-80 rounded-full bg-white/25 blur-[80px]"
      aria-hidden="true"
    />
    <span
      class="pointer-events-none absolute -bottom-32 start-[-80px] -z-10 h-72 w-72 rounded-full bg-primary-deep/60 blur-[80px]"
      aria-hidden="true"
    />

    <div class="mx-auto w-full max-w-container px-4 md:px-8 lg:px-12">
      <div class="max-w-2xl text-center md:text-start">
        <h1 id="about-hero-title" class="text-3xl font-bold leading-tight md:text-5xl">
          {{ t("about.hero.title") }}
        </h1>
        <p class="mt-2 text-2xl font-bold text-warning md:text-4xl">
          {{ t("about.hero.accent") }}
        </p>
        <p class="mx-auto mt-6 max-w-xl text-lg text-white/90 md:mx-0">
          {{ t("about.hero.lede") }}
        </p>

        <div class="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center md:justify-start">
          <NuxtLink
            :to="localePath('/tours')"
            class="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-8 py-4 text-lg font-bold text-primary-deep shadow-lg transition hover:-translate-y-0.5"
          >
            {{ t("about.hero.cta_primary") }}
            <AppIcon :path="mdiArrowLeft" :size="20" class="ltr:rotate-180" />
          </NuxtLink>
          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/30 bg-white/10 px-8 py-4 text-lg font-bold text-white backdrop-blur transition hover:border-white/50 hover:bg-white/20"
            @click="emit('learn-more')"
          >
            <AppIcon :path="mdiPlayCircleOutline" :size="20" />
            {{ t("about.hero.cta_secondary") }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiArrowLeft, mdiPlayCircleOutline } from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();
const emit = defineEmits<{ "learn-more": [] }>();
</script>
