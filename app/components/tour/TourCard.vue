<template>
  <!-- Renders as a link when `to` is passed, otherwise a plain card. Purely
       presentational and direction-agnostic: natural flow + `text-start` put
       icons and text on the logical start edge in both RTL and LTR. -->
  <component
    :is="to ? NuxtLink : 'article'"
    :to="to"
    class="group flex h-full flex-col gap-4 overflow-hidden rounded-xl bg-surface pb-4 text-start shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
  >
    <!-- Cover: fixed height so the carousel arrows can center on it reliably. -->
    <div class="relative h-[220px] w-full shrink-0 overflow-hidden rounded-t-xl">
      <NuxtImg
        :src="image"
        :alt="imageAlt ?? title"
        width="380"
        height="220"
        format="webp"
        loading="lazy"
        sizes="90vw sm:45vw lg:360px"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    </div>

    <div class="flex flex-1 flex-col gap-2 px-4">
      <!-- Badge (tour type) -->
      <span
        v-if="badge"
        class="inline-flex w-fit items-center rounded-surface bg-accent/20 px-3 py-1.5 text-xs font-bold capitalize leading-none text-danger-deep"
      >
        {{ badge }}
      </span>

      <h3 class="text-base font-bold capitalize leading-[26.4px] text-fg">{{ title }}</h3>

      <!-- Meta rows: icon leads on the start edge, value follows. -->
      <ul class="flex flex-col gap-1 text-sm leading-4 text-fg-muted">
        <li v-if="date" class="flex items-center gap-2">
          <AppIcon :path="mdiCalendarBlankOutline" :size="20" class="shrink-0" />
          <span>{{ date }}</span>
        </li>
        <li v-if="location" class="flex items-center gap-2.5">
          <AppIcon :path="mdiMapMarkerOutline" :size="20" class="shrink-0" />
          <span>{{ location }}</span>
        </li>
        <li v-if="seats" class="flex items-center gap-2.5">
          <AppIcon :path="mdiAccountGroupOutline" :size="20" class="shrink-0" />
          <span>{{ seats }}</span>
        </li>
        <li v-if="visa" class="flex items-center gap-2.5">
          <AppIcon :path="mdiAccountGroupOutline" :size="20" class="shrink-0" />
          <span>{{ visa }}</span>
        </li>
      </ul>

      <!-- Guide / rating line -->
      <p v-if="host" class="text-sm leading-[22px] text-fg">{{ host }}</p>

      <!-- Price -->
      <p v-if="price" class="mt-auto font-bold capitalize leading-[26.4px] text-fg">
        <span class="text-xl">{{ price }}</span>
        <span v-if="priceUnit" class="text-meta text-fg-muted"> / {{ priceUnit }}</span>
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
  /** Type tag shown above the title, e.g. "جولة". */
  badge?: string;
  title: string;
  /** Localized, display-ready strings for the meta rows. */
  date?: string;
  /** Location, optionally joined with the duration ("العلا · يوم واحد"). */
  location?: string;
  seats?: string;
  /** Visa requirement line for international tours ("التأشيرة: حسب الجنسية"). */
  visa?: string;
  /** Guide + rating line, e.g. "مع المرشدة العنود · ★ 4.8 (64)". */
  host?: string;
  /** Display-ready price incl. currency ("950 ر.س") + its unit ("للشخص"). */
  price?: string;
  priceUnit?: string;
  /** When set, the whole card becomes a link to this route. */
  to?: string;
}>();
</script>
