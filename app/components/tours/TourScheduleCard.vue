<template>
  <!-- One tour date. Purely presentational + direction-agnostic: logical
       `text-start` and logical flow mean it mirrors correctly in RTL/LTR. -->
  <component
    :is="to ? NuxtLink : 'article'"
    :to="to"
    class="group flex h-full flex-col overflow-hidden rounded-card bg-surface text-start shadow-card ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
  >
    <!-- Cover -->
    <div class="relative h-[200px] w-full overflow-hidden">
      <NuxtImg
        :src="image"
        :alt="title"
        width="360"
        height="220"
        format="webp"
        loading="lazy"
        sizes="100vw sm:50vw lg:320px"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    </div>

    <div class="flex flex-1 flex-col gap-2 p-4">
      <!-- Type/attendance badge -->
      <span
        class="inline-flex w-fit items-center rounded-surface px-3 py-1.5 text-xs font-bold"
        :class="
          badgeTone === 'online'
            ? 'bg-warning/15 text-warning'
            : 'bg-primary/10 text-primary-deep'
        "
      >
        {{ badge }}
      </span>

      <!-- Title + subtitle -->
      <div class="text-base leading-relaxed">
        <h3 class="font-bold text-fg">{{ title }}</h3>
        <p v-if="subtitle" class="font-normal text-fg-muted">{{ subtitle }}</p>
      </div>

      <!-- Meta rows: value leads, icon on its end side (mirrors RTL/LTR). -->
      <ul class="flex flex-col gap-1.5 text-sm text-fg-muted">
        <li class="flex items-center gap-2">
          <AppIcon :path="mdiCalendarBlankOutline" :size="18" class="shrink-0 text-fg-subtle" />
          <span>{{ date }}</span>
        </li>
        <li class="flex items-center gap-2">
          <AppIcon :path="mdiMapMarkerOutline" :size="18" class="shrink-0 text-fg-subtle" />
          <span>{{ location }}</span>
        </li>
        <li class="flex items-center gap-2">
          <AppIcon :path="mdiClockOutline" :size="18" class="shrink-0 text-fg-subtle" />
          <span>{{ durationLabel }}</span>
        </li>
      </ul>

      <!-- Description -->
      <p class="line-clamp-2 text-sm leading-relaxed text-fg-muted">
        {{ description }}
      </p>

      <!-- Footer: price on the start edge, book CTA on the end edge. -->
      <div class="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
        <div class="flex flex-col text-start leading-tight">
          <span class="text-xs text-fg-muted">{{ t("tours.price_from") }}</span>
          <span class="text-base font-bold text-fg">
            {{ priceLabel }}
          </span>
        </div>
        <span
          class="inline-flex items-center rounded-xl bg-primary px-5 py-2 text-sm font-bold text-white transition group-hover:bg-primary-deep"
        >
          {{ t("tours.book") }}
        </span>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { NuxtLink } from "#components";
import {
  mdiCalendarBlankOutline,
  mdiMapMarkerOutline,
  mdiClockOutline,
} from "@mdi/js";

const props = defineProps<{
  image: string;
  title: string;
  subtitle?: string;
  badge: string;
  badgeTone: "inperson" | "online";
  date: string;
  location: string;
  durationLabel: string;
  description: string;
  price: number;
  to?: string;
}>();

const { t } = useI18n();

const priceLabel = computed(
  () =>
    `${props.price.toLocaleString("en-US")} ${t("tours.currency")} / ${t("tours.per_person")}`
);
</script>
