<template>
  <!-- Renders as a link when `to` is passed, otherwise a plain card. Reused
       across tour listings, so it stays purely presentational and direction-
       agnostic (logical `text-start` + logical flow flip correctly RTL/LTR). -->
  <component
    :is="to ? NuxtLink : 'article'"
    :to="to"
    class="group block overflow-hidden rounded-card bg-surface pb-4 text-start shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
  >
    <!-- Cover: full-bleed at the top, flush to the card edges (design crops to a
         fixed height so the carousel arrows can center on it reliably). -->
    <div class="relative h-[200px] w-full overflow-hidden">
      <NuxtImg
        :src="image"
        :alt="imageAlt ?? title"
        width="380"
        height="220"
        sizes="90vw sm:45vw lg:360px"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    </div>

    <div class="flex flex-col gap-2 px-4 pt-4">
      <!-- Badge (tour type, e.g. in-person) -->
      <span
        v-if="badge"
        class="inline-flex w-fit items-center rounded-surface bg-accent/20 px-3 py-1.5 text-xs font-bold text-accent-deep"
      >
        {{ badge }}
      </span>

      <!-- Title + subtitle -->
      <div class="text-base leading-relaxed">
        <h3 class="font-bold text-fg">{{ title }}</h3>
        <p v-if="subtitle" class="font-normal text-fg-muted">{{ subtitle }}</p>
      </div>

      <!-- Meta rows: value sits on the start edge, icon leads on its end side
           (mirrors the design in RTL and stays symmetric in LTR). -->
      <ul class="flex flex-col gap-1 text-sm text-fg-muted">
        <li v-if="date" class="flex items-center gap-2">
          <span>{{ date }}</span>
          <AppIcon :path="mdiCalendarBlankOutline" :size="18" class="shrink-0 text-fg-subtle" />
        </li>
        <li v-if="location" class="flex items-center gap-2">
          <span>{{ location }}</span>
          <AppIcon :path="mdiMapMarkerOutline" :size="18" class="shrink-0 text-fg-subtle" />
        </li>
        <li v-if="attendees" class="flex items-center gap-2">
          <span>{{ attendees }}</span>
          <AppIcon :path="mdiAccountGroupOutline" :size="18" class="shrink-0 text-fg-subtle" />
        </li>
      </ul>

      <!-- Description -->
      <p v-if="description" class="text-sm leading-relaxed text-fg-muted">
        {{ description }}
      </p>
    </div>
  </component>
</template>

<script setup lang="ts">
import { NuxtLink } from "#components";
import {
  mdiCalendarBlankOutline,
  mdiMapMarkerOutline,
  mdiAccountGroupOutline,
} from "@mdi/js";

defineProps<{
  /** Cover image (public path or remote URL). */
  image: string;
  imageAlt?: string;
  /** Type tag shown above the title, e.g. "حضورية" (in-person). */
  badge?: string;
  title: string;
  subtitle?: string;
  /** Localized, display-ready strings for the meta rows. */
  date?: string;
  location?: string;
  attendees?: string;
  description?: string;
  /** When set, the whole card becomes a link to this route. */
  to?: string;
}>();
</script>
