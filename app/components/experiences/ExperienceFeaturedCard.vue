<template>
  <!-- A highlighted experience in the dark featured strip. White card, image on
       top, a scarcity badge, then title/subtitle and a teal meta line. -->
  <article
    class="flex h-full flex-col gap-3 rounded-card bg-surface p-4 text-start shadow-card"
  >
    <div class="aspect-[16/9] overflow-hidden rounded-[12px] bg-surface-muted">
      <NuxtImg
        :src="item.image"
        :alt="item.title"
        width="365"
        height="205"
        format="webp"
        loading="lazy"
        sizes="90vw sm:360px lg:380px"
        class="h-full w-full object-cover"
      />
    </div>

    <div>
      <span
        class="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-bold text-accent-deep"
      >
        <AppIcon :path="mdiFire" :size="14" />
        {{ t("experiences.featured.seats", { count: item.seats }) }}
      </span>
    </div>

    <h3 class="text-lg font-bold leading-snug text-fg">{{ item.title }}</h3>
    <p class="text-sm leading-relaxed text-fg-muted">{{ item.subtitle }}</p>

    <p class="mt-auto pt-1 text-sm font-bold text-primary-deep">{{ item.meta }}</p>
  </article>
</template>

<script setup lang="ts">
import { mdiFire } from "@mdi/js";
import type { FeaturedExperience } from "~/composables/useCityExperiences";

defineProps<{ item: FeaturedExperience }>();

const { t } = useI18n();
</script>
