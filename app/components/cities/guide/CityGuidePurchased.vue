<template>
  <div class="bg-bg">
    <div
      class="mx-auto flex max-w-2xl flex-col items-center gap-5 px-4 py-14 text-center md:py-20"
    >
      <!-- Success badge -->
      <div
        class="flex size-24 items-center justify-center rounded-full bg-primary/10 text-primary"
      >
        <AppIcon :path="mdiCheck" :size="44" />
      </div>

      <h1 class="text-3xl font-bold text-fg md:text-4xl">
        {{ t("cities.guide.success.title") }}
      </h1>

      <p class="max-w-xl text-base leading-relaxed text-fg-muted md:text-lg">
        {{ t("cities.guide.success.subtitle") }}
      </p>

      <!-- Order card: cover (end) + details (start) + download actions -->
      <div
        class="flex w-full flex-col items-center gap-5 rounded-card border border-border bg-surface p-5 text-start sm:flex-row sm:items-center"
      >
        <!-- Cover -->
        <div class="h-[120px] w-[90px] shrink-0 rounded-lg bg-primary-darkest" />

        <!-- Details -->
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <h2 class="text-lg font-bold text-fg">
            {{ t("cities.guide.title", { city: guide.name }) }}
          </h2>
          <p class="text-[13px] text-fg-muted">
            {{ t("cities.guide.success.order", { order: guide.orderNumber, price: guide.price }) }}
          </p>
          <p class="text-[13px] text-fg-muted">
            {{ t("cities.guide.success.downloads", { count: guide.downloadLimit }) }}
          </p>
        </div>

        <!-- Actions -->
        <div class="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto">
          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 rounded-control bg-primary px-6 py-3.5 text-base font-bold text-white transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <AppIcon :path="mdiTrayArrowDown" :size="20" class="shrink-0" />
            {{ t("cities.guide.success.download_pdf") }}
          </button>
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-control border border-border bg-surface px-6 py-3.5 text-base font-bold text-fg transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {{ t("cities.guide.success.open_app") }}
          </button>
        </div>
      </div>

      <!-- Tour discount banner -->
      <div
        class="flex w-full flex-col items-start gap-2.5 rounded-card bg-primary-darkest p-5 text-start"
      >
        <h2 class="text-lg font-bold text-white">
          {{ t("cities.guide.success.discount_title", {
            percent: guide.discountPercent,
            city: guide.name,
          }) }}
        </h2>
        <p class="text-sm text-primary">
          {{ t("cities.guide.success.discount_code", { code: guide.discountCode }) }}
        </p>
        <NuxtLink
          :to="localePath(`/cities/${guide.id}`) + '#city-tours'"
          class="mt-1 inline-flex items-center rounded-control bg-accent px-6 py-3.5 text-base font-bold text-white transition hover:bg-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-darkest"
        >
          {{ t("cities.guide.success.discount_cta", { city: guide.name }) }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck, mdiTrayArrowDown } from "@mdi/js";
import type { CityGuide } from "~/composables/useCityGuide";

defineProps<{ guide: CityGuide }>();
const { t } = useI18n();
const localePath = useLocalePath();
</script>
