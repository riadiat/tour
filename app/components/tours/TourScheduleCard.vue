<template>
  <!-- One tour date. Direction-agnostic: logical `text-start`, logical flow
       and `end-*` mean it mirrors correctly in RTL/LTR. The heart sits outside
       the link (a button can't live inside an <a>) and floats over the cover. -->
  <article
    class="group relative h-full overflow-hidden rounded-card bg-surface text-start shadow-card ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-card-hover has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary"
  >
    <component
      :is="to ? NuxtLink : 'div'"
      :to="to"
      class="flex h-full flex-col gap-4 pb-4 focus-visible:outline-none"
    >
      <!-- Cover -->
      <div class="relative h-[220px] w-full shrink-0 overflow-hidden">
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

      <div class="flex flex-1 flex-col gap-2 px-4">
        <!-- Attendance badge -->
        <span
          class="inline-flex w-fit items-center rounded-lg px-3 py-1 text-xs font-bold"
          :class="badgeTone === 'online' ? 'bg-warning/20 text-warning-deep' : 'bg-accent/20 text-accent-deep'"
        >
          {{ badge }}
        </span>

        <!-- Title + "duration · category" line -->
        <div class="text-base leading-[26.4px]">
          <h3 class="font-bold text-fg">{{ title }}</h3>
          <p v-if="subtitle" class="font-normal text-fg">{{ subtitle }}</p>
        </div>

        <!-- Meta rows: icon leads on the start edge, value follows. -->
        <ul class="flex flex-col gap-1 text-sm leading-4 text-fg-muted">
          <li v-if="date" class="flex items-center gap-2">
            <AppIcon :path="mdiCalendarBlankOutline" :size="20" class="shrink-0 text-fg-subtle" />
            <span>{{ date }}</span>
          </li>
          <li v-if="location" class="flex items-center gap-2">
            <AppIcon :path="mdiMapMarkerOutline" :size="20" class="shrink-0 text-fg-subtle" />
            <span>{{ location }}</span>
          </li>
          <li v-if="seatsLabel" class="flex items-center gap-2">
            <AppIcon :path="mdiAccountGroupOutline" :size="20" class="shrink-0 text-fg-subtle" />
            <span>{{ seatsLabel }}</span>
          </li>
        </ul>

        <!-- Description -->
        <p class="line-clamp-2 text-sm leading-[22px] text-fg-muted">
          {{ description }}
        </p>

        <!-- Footer: price on the start edge, book CTA on the end edge. -->
        <div class="mt-auto flex items-center justify-between gap-3 border-t border-border pt-2">
          <div class="flex flex-col text-start leading-normal">
            <span class="text-xs text-fg-muted">{{ t("tours.price_from") }}</span>
            <span class="text-lead font-bold text-fg">{{ priceLabel }}</span>
          </div>
          <span
            class="inline-flex items-center rounded-tile bg-primary-fill px-4 py-[7px] text-sm font-bold text-white transition group-hover:bg-primary-fill"
          >
            {{ t("tours.book") }}
          </span>
        </div>
      </div>
    </component>

    <TourFavoriteButton
      v-if="id != null"
      :tour-id="id"
      :initial="favorite"
      overlay
      class="absolute end-3 top-3 z-10"
    />
  </article>
</template>

<script setup lang="ts">
import { NuxtLink } from "#components";
import {
  mdiAccountGroupOutline,
  mdiCalendarBlankOutline,
  mdiMapMarkerOutline,
} from "@mdi/js";

const props = withDefaults(
  defineProps<{
    /** Tour id; enables the favourite heart. */
    id?: string | number;
    image: string;
    title: string;
    subtitle?: string;
    badge: string;
    badgeTone: "inperson" | "online";
    date: string;
    location: string;
    /** "N seats left" for in-person tours, "live online session" for online ones. */
    seatsLabel?: string;
    description: string;
    price: number;
    favorite?: boolean;
    to?: string;
  }>(),
  { favorite: false }
);

const { t } = useI18n();

const priceLabel = computed(
  () => `${props.price.toLocaleString("en-US")} ${t("tours.currency")} / ${t("tours.per_person")}`
);
</script>
