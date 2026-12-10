<template>
  <!-- Tour card for the "tours through the city" row. Direction-agnostic:
       `text-start`, logical utilities and `justify-between` keep it natural in
       RTL/LTR. -->
  <article
    class="group flex h-full flex-col overflow-hidden rounded-card bg-surface text-start shadow-card ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-card-hover"
  >
    <!-- Cover + availability badge -->
    <div class="relative h-48 w-full overflow-hidden">
      <NuxtImg
        :src="tour.image"
        :alt="tour.title"
        width="420"
        height="240"
        format="webp"
        loading="lazy"
        sizes="100vw sm:50vw lg:420px"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <span
        class="absolute bottom-3 start-3 inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-bold text-white"
      >
        {{ tour.status }}
      </span>
    </div>

    <!-- Body -->
    <div class="flex flex-1 flex-col gap-2 p-4">
      <h3 class="text-base font-bold text-fg">{{ tour.title }}</h3>
      <p class="text-sm text-fg-muted">{{ tour.subtitle }}</p>

      <p class="flex items-center gap-2 text-sm text-fg-muted">
        <AppIcon :path="mdiCalendarBlankOutline" :size="18" class="shrink-0 text-fg-subtle" />
        <span>{{ tour.date }}</span>
      </p>

      <!-- Footer: price on the start edge, book CTA on the end edge. -->
      <div class="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
        <div class="flex flex-col leading-tight">
          <span class="text-xs text-fg-muted">{{ t("tours.price_from") }}</span>
          <span class="text-base font-bold text-fg">{{ priceLabel }}</span>
        </div>
        <NuxtLink
          :to="tour.to ?? localePath('/tours')"
          class="inline-flex items-center rounded-control bg-primary-fill px-5 py-2 text-sm font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          {{ t("tours.book") }}
        </NuxtLink>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { mdiCalendarBlankOutline } from "@mdi/js";
import type { CityTour } from "~/composables/useCityDetail";

const props = defineProps<{ tour: CityTour }>();
const { t } = useI18n();
const localePath = useLocalePath();

const priceLabel = computed(
  () =>
    `${props.tour.price.toLocaleString("en-US")} ${t("tours.currency")} / ${t("tours.per_person")}`
);
</script>
