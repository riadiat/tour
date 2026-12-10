<template>
  <section class="rounded-card border border-border bg-surface p-5 text-start shadow-card md:p-6">
    <h2 class="text-xl font-bold text-fg md:text-2xl">
      {{ t("guides.detail.tours_title", { name: firstName }) }}
    </h2>

    <!-- 1 → 2 → 3 columns as the viewport widens. -->
    <div v-if="tours.length" class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="tour in tours"
        :key="tour.id"
        :to="localePath(`/tours/${tour.id}`)"
        class="group flex flex-col overflow-hidden rounded-card border border-border bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
      >
        <div class="h-[130px] w-full overflow-hidden bg-surface-muted">
          <NuxtImg
            v-if="tour.image"
            :src="tour.image"
            :alt="tour.title"
            width="280"
            height="130"
            format="webp"
            loading="lazy"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
        <div class="flex flex-col gap-1 p-4">
          <h3 class="text-sm font-bold text-fg">{{ tour.title }}</h3>
          <p v-if="metaOf(tour)" class="text-xs text-fg-muted">{{ metaOf(tour) }}</p>
        </div>
      </NuxtLink>
    </div>
    <p v-else class="mt-4 text-sm text-fg-muted">{{ t("guides.detail.no_tours") }}</p>
  </section>
</template>

<script setup lang="ts">
import type { ApiGuideTour } from "~/composables/useGuideProfile";

defineProps<{ tours: ApiGuideTour[]; firstName: string }>();

const { t, locale } = useI18n();
const localePath = useLocalePath();

/** "21 ديسمبر 2026 · 5 ساعات" — only the parts the API sends. */
function metaOf(tour: ApiGuideTour) {
  return [formatDisplayDate(tour.date_from, locale.value), tour.duration].filter(Boolean).join(" · ");
}
</script>
