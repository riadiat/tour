<template>
  <!-- Presentational, direction-agnostic card: content pins to the logical
       start (right in RTL, left in LTR) via `text-start` + logical utilities,
       so it mirrors correctly without any manual reversing. -->
  <component
    :is="to ? NuxtLink : 'article'"
    :to="to"
    class="group flex h-full flex-col overflow-hidden rounded-surface bg-surface p-0.5 text-start shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
  >
    <!-- Cover + floating date badge (pinned to the logical end corner) -->
    <div class="relative">
      <div class="aspect-[305/220] w-full overflow-hidden rounded">
        <NuxtImg
          :src="image"
          :alt="imageAlt ?? title"
          width="305"
          height="220"
          format="webp"
          loading="lazy"
          sizes="90vw sm:45vw lg:305px"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div
        v-if="day"
        class="absolute bottom-3 end-3 flex flex-col items-center rounded-tile bg-surface px-3 py-2 text-center shadow-card"
      >
        <span class="text-sm font-bold leading-none text-fg">{{ day }}</span>
        <span class="mt-1 text-xs leading-none text-fg-muted">{{ month }}</span>
      </div>
    </div>

    <!-- Body -->
    <div class="flex flex-1 flex-col gap-3 px-2 pb-2 pt-3">
      <!-- Type pill -->
      <span
        class="inline-flex w-fit items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary-deep"
      >
        {{ type }}
      </span>

      <!-- Title -->
      <h3 class="text-sm font-bold leading-snug text-fg">{{ title }}</h3>

      <!-- Rating -->
      <div v-if="rating" class="flex items-center gap-2">
 
        <div class="flex items-center gap-1">
          <AppIcon
            v-for="n in 5"
            :key="n"
            :path="mdiStar"
            :size="16"
            class="text-warning"
          />
        </div>       <span class="text-sm font-semibold text-fg-muted">({{ rating }})</span>
      </div>

      <!-- Host + price footer: host on the start edge, price on the end edge -->
      <div class="mt-auto flex items-center justify-between gap-2 pt-1">
        <div v-if="hostName" class="flex items-center gap-2">
          <span class="size-9 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/30">
            <NuxtImg
              v-if="hostImage"
              :src="hostImage"
              :alt="hostName"
              width="36"
              height="36"
              format="webp"
              loading="lazy"
              class="h-full w-full object-cover"
            />
          </span>
          <div class="flex flex-col leading-tight">
            <span class="text-xs font-bold text-fg">{{ hostName }}</span>
            <span class="text-xs font-semibold text-fg-muted">{{ hostLabel }}</span>
          </div>
        </div>

        <!-- `ms-auto` keeps the price on the end edge even when there's no host. -->
        <div v-if="price" class="ms-auto flex items-baseline gap-1">
          <span class="text-base font-bold text-primary-deep">{{ price }}</span>
          <span class="text-sm text-primary-deep">{{ currency }}</span>
          <span class="text-xs text-fg-muted">{{ priceUnit }}</span>
        </div>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { mdiStar } from "@mdi/js";
// Bind the real NuxtLink component (not the string "NuxtLink") so <component
// :is> resolves to a clickable <a>; a string name isn't resolved for globally
// auto-imported components and renders an inert <nuxtlink> element.
import { NuxtLink } from "#components";

defineProps<{
  /** Cover image (resolved by NuxtImg from app/assets/images). */
  image: string;
  imageAlt?: string;
  /** Day number + localized month for the floating date badge. */
  day?: string | number;
  month?: string;
  /** Localized type label, e.g. "تاريخية". */
  type: string;
  title: string;
  /** Display-ready rating, e.g. "4.3". */
  rating?: string;
  hostImage?: string;
  hostName?: string;
  /** Caption under the host name, e.g. "تقييم". */
  hostLabel: string;
  /** Display-ready price + its unit/currency. */
  price: string;
  priceUnit: string;
  currency: string;
  /** When set, the whole card becomes a link to this route. */
  to?: string;
}>();
</script>
