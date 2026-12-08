<template>
  <!-- Presentational landmark card. Direction-agnostic: `text-start` + logical
       utilities mirror it correctly under RTL/LTR. -->
  <!-- `landmark-{id}` is the deep-link target used by the home landmark cards. -->
  <article
    :id="`landmark-${landmark.id}`"
    class="group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-card bg-surface text-start shadow-card ring-1 ring-black/5 target:ring-2 target:ring-primary transition duration-300 hover:-translate-y-1 hover:shadow-card-hover"
  >
    <!-- Cover + badges -->
    <div class="relative h-44 w-full overflow-hidden">
      <NuxtImg
        :src="landmark.image"
        :alt="landmark.title"
        width="340"
        height="220"
        format="webp"
        loading="lazy"
        sizes="100vw sm:50vw lg:320px"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 to-transparent"
      />
      <span
        class="absolute bottom-3 start-3 inline-flex items-center rounded-full bg-primary-darkest/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm"
      >
        {{ landmark.category }}
      </span>
      <span
        v-if="landmark.status"
        class="absolute top-3 end-3 inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-bold text-white"
      >
        {{ landmark.status }}
      </span>
    </div>

    <!-- Body -->
    <div class="flex flex-1 flex-col gap-2 p-4">
      <h3 class="text-base font-bold text-fg">{{ landmark.title }}</h3>
      <p class="line-clamp-3 text-sm leading-relaxed text-fg-muted">
        {{ landmark.description }}
      </p>
      <p class="mt-auto flex items-center gap-1.5 pt-1 text-sm font-semibold text-primary-deep">
        <AppIcon :path="mdiMapMarkerOutline" :size="16" class="shrink-0" />
        <span>{{ landmark.meta }}</span>
      </p>
    </div>
  </article>
</template>

<script setup lang="ts">
import { mdiMapMarkerOutline } from "@mdi/js";
import type { CityLandmark } from "~/composables/useCityDetail";

defineProps<{ landmark: CityLandmark }>();
</script>
