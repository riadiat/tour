<template>
  <!-- Reusable guide card. Presentational: pass a `guide` and, optionally, a
       route to link to. Uses logical utilities + semantic tokens so it renders
       correctly in both RTL/LTR and light/dark. -->
  <component
    :is="to ? NuxtLink : 'div'"
    :to="to ? localePath(to) : undefined"
    class="group flex flex-col gap-3 rounded-surface bg-surface p-3 shadow-card transition duration-300 ease-state hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
  >
    <!-- Portrait -->
    <div class="aspect-[4/3] overflow-hidden rounded-control bg-surface-muted">
      <NuxtImg
        :src="guide.image"
        :alt="guide.name"
        width="320"
        height="240"
        sizes="sm:100vw md:50vw lg:300px"
        class="h-full w-full object-cover transition duration-500 ease-state group-hover:scale-[1.03]"
      />
    </div>

    <!-- Details -->
    <div class="flex flex-col gap-1 text-start">
      <h3 class="text-xl font-bold leading-tight text-fg">{{ guide.name }}</h3>
      <p class="text-sm font-medium text-primary">{{ guide.role }}</p>

      <!-- Location -->
      <p class="mt-0.5 inline-flex items-center gap-1 text-xs text-accent">
        <span>{{ guide.city }}</span>
        <AppIcon :path="mdiMapMarkerOutline" :size="16" />
      </p>
    </div>

    <!-- Rating: stars sit on the start side (right in RTL), count trails them. -->
    <div class="flex items-center gap-2">
      <div class="flex items-center gap-1" :aria-label="ratingLabel">
        <AppIcon
          v-for="i in 5"
          :key="i"
          :path="starIcon(i - 1)"
          :size="17"
          class="text-warning"
        />
      </div>
      <span class="text-xs text-fg-muted">({{ guide.reviewsCount }})</span>
    </div>
  </component>
</template>

<script setup lang="ts">
import { mdiMapMarkerOutline, mdiStar, mdiStarHalfFull, mdiStarOutline } from "@mdi/js";
import { NuxtLink } from "#components";
import type { TourGuide } from "~/types";

const props = defineProps<{
  guide: TourGuide;
  /** Optional internal route; when set the whole card becomes a link. */
  to?: string;
}>();

const localePath = useLocalePath();
const { t } = useI18n();

// Full / half / empty star for the given (0-based) slot.
function starIcon(i: number): string {
  const diff = props.guide.rating - i;
  if (diff >= 0.75) return mdiStar;
  if (diff >= 0.25) return mdiStarHalfFull;
  return mdiStarOutline;
}

const ratingLabel = computed(() =>
  t("home.guides.rating_label", {
    rating: props.guide.rating,
    count: props.guide.reviewsCount,
  })
);
</script>
