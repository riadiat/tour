<template>
  <!-- One experience in the grid. Purely presentational and direction-agnostic:
       relies on RTL/LTR document flow and logical utilities, never physical
       left/right. Host sits on the start edge, price on the end edge. -->
  <article
    class="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface p-3 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover"
  >
    <!-- Cover + floating date badge -->
    <div class="relative aspect-[16/10] shrink-0 overflow-hidden rounded-[12px] bg-surface-muted">
      <NuxtImg
        :src="item.image"
        :alt="item.title"
        width="320"
        height="200"
        format="webp"
        loading="lazy"
        sizes="90vw sm:320px lg:300px"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div
        v-if="item.date"
        class="absolute start-3 top-3 flex w-11 flex-col items-center rounded-[10px] bg-surface/95 px-2 py-1.5 text-center shadow-card backdrop-blur"
      >
        <span class="text-lg font-bold leading-none text-fg">{{ item.date.day }}</span>
        <span class="mt-0.5 text-xs leading-none text-fg-muted">{{ item.date.month }}</span>
      </div>
    </div>

    <!-- Body -->
    <div class="flex flex-1 flex-col gap-2.5 p-2.5 text-start">
      <!-- Pills: city (outlined) + type · domain (teal) -->
      <div class="flex flex-wrap items-center gap-2">
        <span
          v-if="item.city"
          class="inline-flex items-center rounded-full border border-border px-2.5 py-1 text-xs font-medium text-fg-muted"
        >
          {{ item.city }}
        </span>
        <span
          class="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary-deep"
        >
          {{ item.pill }}
        </span>
      </div>

      <h3 class="line-clamp-2 text-base font-bold leading-snug text-fg">
        {{ item.title }}
      </h3>

      <!-- Rating: score then stars (flows naturally) -->
      <div class="flex items-center gap-1.5">
        <span class="text-sm font-bold text-fg">{{ ratingLabel }}</span>
        <div class="flex items-center gap-0.5" :aria-label="ratingLabel">
          <AppIcon
            v-for="n in 5"
            :key="n"
            :path="n <= Math.round(item.rating) ? mdiStar : mdiStarOutline"
            :size="15"
            class="text-warning"
          />
        </div>
      </div>

      <!-- Footer: host (start) · price (end) -->
      <div class="mt-auto flex items-center justify-between gap-3 pt-1">
        <div class="flex min-w-0 items-center gap-2">
          <NuxtImg
            :src="item.host.avatar"
            :alt="item.host.name"
            width="36"
            height="36"
            format="webp"
            loading="lazy"
            class="size-9 shrink-0 rounded-full object-cover"
          />
          <div class="flex min-w-0 flex-col text-start">
            <span class="truncate text-xs font-bold text-fg">{{ item.host.name }}</span>
            <span class="truncate text-xs text-fg-muted">{{ item.host.role }}</span>
          </div>
        </div>

        <div class="flex shrink-0 flex-col items-end text-end">
          <span class="text-sm font-extrabold text-primary" dir="ltr">
            {{ item.price }} {{ currency }}
          </span>
          <span class="text-xs text-fg-muted">{{ perPerson }}</span>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { mdiStar, mdiStarOutline } from "@mdi/js";
import type { ExperienceItem } from "~/composables/useCityExperiences";

const props = defineProps<{ item: ExperienceItem }>();

const { t } = useI18n();

const currency = computed(() => t("place.currency"));
const perPerson = computed(() => t("experiences.per_person"));
// Keep Latin digits (e.g. "4.3") in both locales, matching the design.
const ratingLabel = computed(() => props.item.rating.toFixed(1));
</script>
