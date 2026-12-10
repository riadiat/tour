<template>
  <!-- Notable-figure card. Everything leads on the start edge via `text-start`
       and logical utilities, so it mirrors correctly in RTL/LTR. -->
  <article
    class="flex h-full flex-col gap-3 rounded-card border border-border bg-surface p-5 text-start transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-card-hover"
  >
    <span
      class="flex size-14 items-center justify-center rounded-full bg-accent/15 text-xl font-bold text-accent-deep"
      aria-hidden="true"
    >
      {{ figure.initial }}
    </span>

    <div class="flex flex-col gap-1">
      <h3 class="text-lg font-bold text-fg">{{ figure.name }}</h3>
      <p class="text-sm font-semibold text-accent-deep">{{ figure.category }}</p>
    </div>

    <p class="text-sm leading-relaxed text-fg-muted">{{ figure.description }}</p>

    <p class="mt-auto flex items-center gap-1.5 pt-1 text-sm text-fg-muted">
      <AppIcon :path="mdiMapMarkerOutline" :size="16" class="shrink-0 text-accent" />
      <span>{{ t("cities.figures.linked_prefix") }} {{ figure.linkedTo }}</span>
    </p>

    <button
      type="button"
      class="-my-2 inline-flex w-fit items-center gap-1 py-2 text-sm font-semibold text-primary-deep transition hover:text-primary-deep"
    >
      {{ t("cities.figures.read_bio") }}
      <AppIcon :path="mdiArrowLeft" :size="16" class="ltr:rotate-180" />
    </button>
  </article>
</template>

<script setup lang="ts">
import { mdiMapMarkerOutline, mdiArrowLeft } from "@mdi/js";
import type { CityFigure } from "~/composables/useCityDetail";

defineProps<{ figure: CityFigure }>();
const { t } = useI18n();
</script>
