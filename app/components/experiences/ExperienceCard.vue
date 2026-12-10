<template>
  <!-- One experience in the grid. Purely presentational and direction-agnostic:
       relies on RTL/LTR document flow and logical utilities, never physical
       left/right. Host sits on the start edge, price on the end edge. -->
  <article
    class="group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface p-3 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary"
  >
    <!-- Cover + floating date badge -->
    <div class="relative aspect-[16/10] shrink-0 overflow-hidden rounded-xl bg-surface-muted">
      <NuxtImg
        v-if="item.image"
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
        class="absolute start-3 top-3 flex w-11 flex-col items-center rounded-tile bg-surface/95 px-2 py-1.5 text-center shadow-card backdrop-blur"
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
          v-if="item.pill"
          class="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary-deep"
        >
          {{ item.pill }}
        </span>
      </div>

      <h3 class="line-clamp-2 text-base font-bold leading-snug text-fg">
        <!-- When there's a detail page, the title link stretches over the whole
             card (after:inset-0) so the card is one click target. -->
        <NuxtLink
          v-if="item.to"
          :to="localePath(item.to)"
          class="transition after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-hover:text-primary-deep"
        >
          {{ item.title }}
        </NuxtLink>
        <template v-else>{{ item.title }}</template>
      </h3>

      <!-- Rating: score then stars (flows naturally) -->
      <div v-if="item.rating != null" class="flex items-center gap-1.5">
        <span class="text-sm font-bold text-fg">{{ ratingLabel }}</span>
        <div class="flex items-center gap-0.5" :aria-label="ratingLabel">
          <AppIcon
            v-for="n in 5"
            :key="n"
            :path="n <= Math.round(item.rating ?? 0) ? mdiStar : mdiStarOutline"
            :size="15"
            class="text-warning"
          />
        </div>
      </div>

      <!-- Footer: host (start) · price (end) -->
      <div class="mt-auto flex items-center justify-between gap-3 pt-1">
        <div v-if="item.host" class="flex min-w-0 items-center gap-2">
          <NuxtImg
            v-if="item.host.avatar"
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
            <span v-if="item.host.role" class="truncate text-xs text-fg-muted">{{ item.host.role }}</span>
          </div>
        </div>

        <div v-if="item.price != null" class="ms-auto flex shrink-0 flex-col items-end text-end">
          <template v-if="item.price > 0">
            <span class="text-sm font-extrabold text-primary-deep" dir="ltr">
              {{ item.price }} {{ currency }}
            </span>
            <span class="text-xs text-fg-muted">{{ perPerson }}</span>
          </template>
          <span v-else class="text-sm font-extrabold text-primary-deep">{{ t("experiences.free") }}</span>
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
const localePath = useLocalePath();

const currency = computed(() => t("place.currency"));
const perPerson = computed(() => t("experiences.per_person"));
// Keep Latin digits (e.g. "4.3") in both locales, matching the design.
const ratingLabel = computed(() => (props.item.rating ?? 0).toFixed(1));
</script>
