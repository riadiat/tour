<template>
  <section v-if="guides.length" class="bg-bg" aria-labelledby="home-guides-title">
    <div class="mx-auto max-w-container px-4 py-14 md:px-8 md:py-20">
      <!-- Header: title on the start side (right in RTL), "more" link on the
           end side. justify-between keeps them apart at every breakpoint. -->
      <header data-reveal="self" class="flex items-center justify-between gap-4">
        <h2
          id="home-guides-title"
          class="text-2xl font-bold capitalize leading-tight text-fg md:text-3xl lg:text-[40px]"
        >
          {{ t("home.guides.title") }}
        </h2>

        <NuxtLink
          :to="localePath('/guides')"
          class="inline-flex shrink-0 items-center gap-1.5 text-lg font-semibold text-primary-deep transition hover:text-primary-deep md:text-xl"
        >
          {{ t("home.guides.more") }}
          <AppIcon :path="mdiChevronLeft" :size="22" class="ltr:rotate-180" />
        </NuxtLink>
      </header>

      <!-- Card grid: 1 → 2 → 4 columns as the viewport widens. -->
      <div data-reveal="stagger" class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 md:mt-10">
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

const { t } = useI18n();
const localePath = useLocalePath();

// Live guides from GET /api/v1/tours/home (`guides`); the section hides when
// there are none.
const { data: home } = useToursHome();

const guides = computed<TourGuide[]>(() =>
  (home.value?.guides ?? []).map((g) => ({
    id: g.id,
    name: g.name,
    role: g.title || t(guideRoleKey(g as { is_female?: unknown; gender?: unknown })),
    city: g.city ?? "",
    image: g.photo || "",
    rating: g.rating ?? null,
  }))
);
</script>
