<template>
  <!-- Reusable guide card. Presentational: pass a `guide` and, optionally, a
       route to link to. Content is center-aligned (matches the Figma design) and
       symmetric, so it reads the same in RTL and LTR. The city/rating micro-rows
       are pinned to dir="ltr" so the text stays on the left and the icon on the
       right exactly as designed, instead of flipping under the RTL page. -->
  <component
    :is="to ? NuxtLink : 'div'"
    :to="to ? localePath(to) : undefined"
    class="group flex flex-col items-center gap-2 rounded-surface border border-border bg-surface px-4 py-4 text-center transition duration-300 ease-state hover:-translate-y-1 hover:border-transparent hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
  >
    <!-- Avatar: circular, white rim + soft glow, floats above the card. -->
    <div
      class="relative size-28 shrink-0 overflow-hidden rounded-full ring-[3px] ring-surface shadow-[0_0_16px_0_rgba(0,0,0,0.18)]"
    >
      <NuxtImg
        v-if="guide.image"
        :src="guide.image"
        :alt="guide.name"
        width="224"
        height="224"
        format="webp"
        loading="lazy"
        class="h-full w-full object-cover transition duration-500 ease-state group-hover:scale-[1.04]"
      />
      <span
        v-else
        aria-hidden="true"
        class="flex h-full w-full items-center justify-center bg-primary/10 text-4xl font-bold text-primary-deep"
      >
        {{ guide.name.trim().charAt(0) }}
      </span>
    </div>

    <!-- Name + role -->
    <h3 class="text-xl font-bold leading-tight text-fg md:text-[22px]">
      {{ guide.name }}
    </h3>
    <p class="text-ui font-medium text-primary-deep">{{ guide.role }}</p>

    <!-- Location: city then pin, left-to-right as in the design. Hidden when
         the guide has no city set (live profiles may omit it). -->
    <p v-if="guide.city" dir="ltr" class="flex items-center gap-1 text-xs text-fg-muted">
      <span>{{ guide.city }}</span>
      <AppIcon :path="mdiMapMarkerOutline" :size="16" class="shrink-0" />
    </p>

    <!-- Rating: numeric score then a single gold star. Hidden when the guide
         has no rating yet (`null`), per the API's "null = hide" contract. -->
    <p
      v-if="guide.rating != null"
      dir="ltr"
      class="flex items-center gap-1"
      :aria-label="ratingLabel"
    >
      <span class="text-lead font-bold text-fg">{{ guide.rating.toFixed(1) }}</span>
      <AppIcon :path="mdiStar" :size="20" class="shrink-0 text-warning" />
    </p>
  </component>
</template>

<script setup lang="ts">
import { mdiMapMarkerOutline, mdiStar } from "@mdi/js";
import { NuxtLink } from "#components";
import type { TourGuide } from "~/types";

const props = defineProps<{
  guide: TourGuide;
  /** Optional internal route; when set the whole card becomes a link. */
  to?: string;
}>();

const localePath = useLocalePath();
const { t } = useI18n();

const ratingLabel = computed(() =>
  t("home.guides.rating_label", {
    rating: props.guide.rating,
    count: props.guide.reviewsCount,
  })
);
</script>
