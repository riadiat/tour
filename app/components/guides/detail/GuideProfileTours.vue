<template>
  <section class="rounded-card border border-border bg-surface p-5 text-start shadow-card md:p-6">
    <h2 class="text-xl font-bold text-fg md:text-2xl">
      {{ t("guides.detail.tours_title", { name: guide.firstName }) }}
    </h2>

    <!-- 1 → 2 → 3 columns as the viewport widens. -->
    <div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="tour in guide.tours"
        :key="tour.id"
        :to="localePath(`/tours/${tour.id}`)"
        class="group flex flex-col overflow-hidden rounded-card border border-border bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div class="h-[130px] w-full overflow-hidden">
          <NuxtImg
            :src="tour.image"
            :alt="tour.title"
            width="280"
            height="130"
            format="webp"
            loading="lazy"
            sizes="100vw sm:50vw lg:280px"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
        <div class="flex flex-col gap-1 p-4">
          <h3 class="text-sm font-bold text-fg">{{ tour.title }}</h3>
          <p class="text-xs text-fg-muted">{{ tour.meta }}</p>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { GuideProfile } from "~/composables/useGuideProfile";

defineProps<{ guide: GuideProfile }>();

const { t } = useI18n();
const localePath = useLocalePath();
</script>
