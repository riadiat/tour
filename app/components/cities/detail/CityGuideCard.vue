<template>
  <!-- Horizontal guide card. The name/specialty/rating cluster leads on the
       start edge with the portrait beside it, matching the design. Logical
       utilities keep it correct in RTL/LTR. -->
  <article
    class="flex items-center gap-4 rounded-card border border-border bg-surface p-4 text-start transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-card-hover"
  >
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <h3 class="truncate text-lg font-bold text-fg">{{ guide.name }}</h3>
      <p class="truncate text-sm text-fg-muted">{{ guide.specialty }}</p>
      <p class="flex items-center gap-1.5 text-sm font-semibold text-accent-deep">
        <span>{{ guide.rating.toFixed(1) }}</span>
        <AppIcon :path="mdiStar" :size="16" class="shrink-0 text-warning" />
        <span class="text-fg-subtle">·</span>
        <span>{{ t("cities.guides.certified") }}</span>
      </p>
    </div>

    <div
      class="size-16 shrink-0 overflow-hidden rounded-full ring-2 ring-surface shadow-[0_0_12px_0_rgba(0,0,0,0.15)]"
    >
      <NuxtImg
        :src="guide.image"
        :alt="guide.name"
        width="128"
        height="128"
        format="webp"
        loading="lazy"
        class="h-full w-full object-cover"
      />
    </div>
  </article>
</template>

<script setup lang="ts">
import { mdiStar } from "@mdi/js";
import type { CityGuide } from "~/composables/useCityDetail";

defineProps<{ guide: CityGuide }>();
const { t } = useI18n();
</script>
