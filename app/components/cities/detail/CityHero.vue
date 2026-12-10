<template>
  <!-- Full-bleed city hero. A cinematic brand wash (deep teal, stronger on the
       logical start edge + bottom) keeps the white content legible over the
       photo. Everything flows from the start edge via `text-start`, so it reads
       naturally in both RTL and LTR. -->
  <section class="relative isolate overflow-hidden">
    <NuxtImg
      :src="hero.image"
      :alt="name"
      width="1920"
      height="1080"
      format="webp"
      preload
      loading="eager"
      fetchpriority="high"
      class="absolute inset-0 -z-10 h-full w-full object-cover"
    />
    <div
      aria-hidden="true"
      class="absolute inset-0 -z-10 bg-gradient-to-t from-primary-darkest/90 via-primary-darkest/45 to-primary-darkest/10"
    />
    <div
      aria-hidden="true"
      class="absolute inset-0 -z-10 bg-gradient-to-l from-transparent to-primary-darkest/80 rtl:bg-gradient-to-r"
    />

    <div
      class="mx-auto flex min-h-[500px] max-w-container flex-col justify-between gap-8 px-4 py-8 text-start md:min-h-[560px] md:px-8 md:py-10"
    >
      <!-- Breadcrumb -->
      <nav class="flex flex-wrap items-center gap-1.5 text-sm text-white/80">
        <NuxtLink :to="localePath('/')" class="transition hover:text-white">
          {{ t("nav.home") }}
        </NuxtLink>
        <AppIcon :path="mdiChevronLeft" :size="15" class="ltr:rotate-180" />
        <NuxtLink :to="localePath('/')" class="transition hover:text-white">
          {{ t("cities.breadcrumb_cities") }}
        </NuxtLink>
        <AppIcon :path="mdiChevronLeft" :size="15" class="ltr:rotate-180" />
        <span class="text-white">{{ name }}</span>
      </nav>

      <!-- Content stack -->
      <div class="flex max-w-[640px] flex-col items-start gap-4">
        <span
          class="inline-flex items-center rounded-full bg-accent px-3.5 py-1.5 text-sm font-semibold text-white"
        >
          {{ hero.tag }}
        </span>

        <h1 class="text-4xl font-bold leading-tight text-white md:text-6xl">
          {{ name }}
        </h1>

        <p class="text-lg leading-relaxed text-white/90 md:text-xl">
          {{ hero.subtitle }}
        </p>

        <!-- Quick-fact chips -->
        <ul class="flex flex-wrap gap-2.5">
          <li
            v-for="chip in hero.chips"
            :key="chip"
            class="inline-flex items-center rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur-sm"
          >
            {{ chip }}
          </li>
        </ul>

        <!-- CTAs -->
        <div class="mt-1 flex flex-wrap gap-3">
          <NuxtLink
            :to="localePath(`/cities/${id}/guide`)"
            class="theme-light inline-flex items-center rounded-control bg-white px-6 py-3 font-bold text-primary-deep shadow-card transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-darkest"
          >
            {{ t("cities.hero.guide_cta", { city: name, price: hero.guidePrice }) }}
          </NuxtLink>
          <a
            href="#city-tours"
            class="inline-flex items-center rounded-control bg-primary-fill px-6 py-3 font-bold text-white shadow-glow-teal transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-darkest"
          >
            {{ t("cities.hero.tours_cta", { city: name }) }}
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";
import type { CityDetail } from "~/composables/useCityDetail";

// `id` is the city (region) id — the guide CTA links to /cities/[id]/guide.
defineProps<{ id: string; hero: CityDetail["hero"]; name: string }>();

const { t } = useI18n();
const localePath = useLocalePath();
</script>
