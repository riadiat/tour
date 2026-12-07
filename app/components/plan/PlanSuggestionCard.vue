<template>
  <article
    class="flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-card-hover"
  >
    <!-- Cover -->
    <div class="relative h-[200px] w-full overflow-hidden">
      <NuxtImg
        :src="suggestion.image"
        :alt="suggestion.title"
        width="400"
        height="200"
        format="webp"
        loading="lazy"
        sizes="100vw sm:50vw lg:400px"
        class="h-full w-full object-cover"
      />
    </div>

    <div class="flex flex-1 flex-col gap-4 p-5">
      <!-- Match % on the end edge, category tags leading on the start. -->
      <div class="flex items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <span
            v-for="tag in suggestion.tags"
            :key="tag"
            class="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-fg-muted"
          >
            {{ tag }}
          </span>
        </div>
        <span
          class="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary-deep"
        >
          {{ t("plan.suggestions.match", { percent: suggestion.match }) }}
        </span>
      </div>

      <!-- Title + provider / duration -->
      <div class="flex flex-col gap-2">
        <h3 class="line-clamp-2 text-lg font-bold leading-snug text-fg">
          {{ suggestion.title }}
        </h3>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
          <span>{{ suggestion.provider }}</span>
          <span class="flex items-center gap-1">
            <AppIcon :path="mdiClockOutline" :size="15" class="text-fg-subtle" />
            {{ suggestion.duration }}
          </span>
        </div>
      </div>

      <!-- Why it matches -->
      <ul class="flex flex-col gap-2">
        <li
          v-for="reason in suggestion.reasons"
          :key="reason"
          class="flex items-center gap-2 text-sm text-fg"
        >
          <AppIcon :path="mdiCheckCircleOutline" :size="16" class="shrink-0 text-success" />
          <span>{{ reason }}</span>
        </li>
      </ul>

      <!-- Footer: price on the start edge, request CTA on the end. -->
      <div class="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
        <div class="flex flex-col leading-tight">
          <span class="text-xl font-bold text-fg">
            {{ priceLabel }}
          </span>
          <span class="text-xs text-fg-muted">{{ t("plan.suggestions.price_note") }}</span>
        </div>
        <button
          type="button"
          class="inline-flex shrink-0 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          {{ t("plan.suggestions.order") }}
        </button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { mdiClockOutline, mdiCheckCircleOutline } from "@mdi/js";
import type { PlanSuggestion } from "~/composables/usePlanner";

const props = defineProps<{ suggestion: PlanSuggestion }>();

const { t } = useI18n();

const priceLabel = computed(
  () => `${props.suggestion.price.toLocaleString("en-US")} ${t("tours.currency")}`
);
</script>
