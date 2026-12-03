<template>
  <section class="bg-bg" aria-labelledby="home-guides-title">
    <div class="mx-auto max-w-container px-4 py-14 md:px-8 md:py-20">
      <!-- Header: title on the start side (right in RTL), "more" link on the
           end side. justify-between keeps them apart at every breakpoint. -->
      <header class="flex items-center justify-between gap-4">
        <h2
          id="home-guides-title"
          class="text-2xl font-bold capitalize leading-tight text-fg md:text-3xl lg:text-[40px]"
        >
          {{ t("home.guides.title") }}
        </h2>

        <NuxtLink
          :to="localePath('/guides')"
          class="inline-flex shrink-0 items-center gap-1.5 text-lg font-semibold text-primary transition hover:text-primary-deep md:text-xl"
        >
          {{ t("home.guides.more") }}
          <AppIcon :path="mdiChevronLeft" :size="22" class="ltr:rotate-180" />
        </NuxtLink>
      </header>

      <!-- Card grid: 1 → 2 → 4 columns as the viewport widens. -->
      <div class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 md:mt-10">
        <GuideCard
          v-for="guide in guides"
          :key="guide.id"
          :guide="guide"
          :to="`/guides/${guide.id}`"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";
import type { TourGuide } from "~/types";

const { t, locale } = useI18n();
const localePath = useLocalePath();

// Live guides from GET /api/v1/tours/home (`guides`), falling back to the
// localized sample set when the endpoint is unavailable.
const { data: home } = useToursHome();

const guides = computed<TourGuide[]>(() => {
  const api = home.value?.guides;
  if (api?.length) {
    return api.map((g) => ({
      id: g.id,
      name: g.name,
      role: g.title || t("home.guides.role"),
      city: g.city ?? "",
      // Live profiles may not have a photo yet — fall back to a placeholder.
      image: g.photo || "/guides/guide-1.png",
      rating: g.rating ?? null,
    }));
  }

  const ar = locale.value === "ar";
  const role = t("home.guides.role");
  return [
    {
      id: 1,
      name: ar ? "فرح الدمرداش" : "Farah El-Damardash",
      city: ar ? "القاهرة" : "Cairo",
      image: "/guides/guide-1.png",
      rating: 4.5,
      reviewsCount: 15,
      role,
    },
    {
      id: 2,
      name: ar ? "رهف مطر" : "Rahaf Matar",
      city: ar ? "دبى" : "Dubai",
      image: "/guides/guide-2.jpg",
      rating: 4.5,
      reviewsCount: 15,
      role,
    },
    {
      id: 3,
      name: ar ? "مريم المقدسى" : "Mariam Al-Maqdisi",
      city: ar ? "دمشق" : "Damascus",
      image: "/guides/guide-3.jpg",
      rating: 4.5,
      reviewsCount: 15,
      role,
    },
    {
      id: 4,
      name: ar ? "العنود محمد" : "Al-Anoud Mohammed",
      city: ar ? "الرياض" : "Riyadh",
      image: "/guides/guide-4.png",
      rating: 4.5,
      reviewsCount: 15,
      role,
    },
  ];
});
</script>
