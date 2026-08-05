<template>
  <section class="bg-bg" aria-labelledby="home-exhibitions-title">
    <div class="mx-auto max-w-container px-4 py-14 md:px-8 md:py-20">
      <!-- Header: title + subtitle on the start side, "more" link on the end. -->
      <header class="flex items-start justify-between gap-4">
        <div class="flex flex-col gap-2">
          <h2
            id="home-exhibitions-title"
            class="text-2xl font-bold capitalize leading-tight text-fg md:text-3xl lg:text-[40px]"
          >
            {{ t("home.exhibitions.title") }}
          </h2>
          <p class="text-base text-fg-muted md:text-lg lg:text-2xl">
            {{ t("home.exhibitions.subtitle") }}
          </p>
        </div>

        <NuxtLink
          :to="localePath('/exhibitions')"
          class="inline-flex shrink-0 items-center gap-1.5 text-lg font-semibold text-primary transition hover:text-primary-deep md:text-xl"
        >
          {{ t("home.exhibitions.more") }}
          <AppIcon :path="mdiChevronLeft" :size="22" class="ltr:rotate-180" />
        </NuxtLink>
      </header>

      <!-- Card grid: 1 → 2 → 4 columns as the viewport widens. -->
      <div class="mt-8 grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-4 md:mt-10">
        <ExhibitionCard
          v-for="item in exhibitions"
          :key="item.id"
          :exhibition="item"
          :to="`/exhibitions/${item.id}`"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";
import type { Exhibition } from "~/types";

const { t, locale } = useI18n();
const localePath = useLocalePath();

// Sample data — swap for a `useExhibitions()` composable (built on `useApi()`)
// once the endpoint exists. Copy is localized so the section stays bilingual.
const exhibitions = computed<Exhibition[]>(() => {
  const ar = locale.value === "ar";
  return Array.from({ length: 4 }, (_, i) => ({
    id: i + 1,
    category: ar ? "سياحة" : "Tourism",
    title: ar ? "معرض الخدمات السياحية" : "Tourism Services Expo",
    description: ar
      ? "معرض مخصص للخدمات السياحية شركات محلية و عالمية تهدف الى تقديم احدث الوسائل للزوار"
      : "An expo dedicated to tourism services — local and global companies presenting the latest offerings to visitors.",
    city: ar ? "جدة" : "Jeddah",
    image: "/images/exhibitions/exhibition-1.jpg",
    price: 20,
  }));
});
</script>
