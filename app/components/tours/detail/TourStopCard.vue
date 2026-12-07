<template>
  <!-- One itinerary stop. Number badge leads on the start edge (right in RTL),
       the photo trails on the end edge. -->
  <article
    class="flex items-stretch gap-3 rounded-card border bg-surface p-3 transition sm:gap-4"
    :class="active ? 'border-primary ring-1 ring-primary/40' : 'border-border'"
  >
    <span
      class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white"
    >
      {{ index + 1 }}
    </span>

    <div class="flex min-w-0 flex-1 flex-col gap-2 text-start">
      <h3 class="text-sm font-bold text-fg sm:text-base">{{ stop.title }}</h3>

      <ul v-if="stop.tags.length" class="flex flex-wrap gap-1.5">
        <li
          v-for="(tag, i) in stop.tags"
          :key="i"
          class="rounded-surface bg-surface-muted px-2 py-0.5 text-xs font-semibold text-fg-muted"
        >
          {{ tag }}
        </li>
      </ul>

      <p v-if="stop.desc" class="line-clamp-2 text-xs leading-relaxed text-fg-muted sm:text-sm">
        {{ stop.desc }}
      </p>
    </div>

    <NuxtImg
      v-if="stop.image"
      :src="stop.image"
      :alt="stop.title"
      width="160"
      height="120"
      format="webp"
      loading="lazy"
      class="h-20 w-24 shrink-0 rounded-surface object-cover sm:h-28 sm:w-36"
    />
  </article>
</template>

<script setup lang="ts">
import type { TourStop } from "~/composables/useTourDetail";

defineProps<{ stop: TourStop; index: number; active?: boolean }>();
</script>
