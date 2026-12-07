<template>
  <!-- Reusable exhibition card. Presentational: pass an `exhibition` and,
       optionally, a route to link to. Logical utilities + semantic tokens keep
       it correct in both RTL/LTR and light/dark. -->
  <component
    :is="to ? NuxtLink : 'div'"
    :to="to ? localePath(to) : undefined"
    class="group flex w-full flex-col gap-4 rounded-card bg-surface p-2 shadow-card transition duration-300 ease-state hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
  >
    <!-- Cover -->
    <div class="aspect-[3/2] overflow-hidden rounded bg-surface-muted">
      <NuxtImg
        v-if="exhibition.image"
        :src="exhibition.image"
        :alt="exhibition.title"
        width="303"
        height="205"
        format="webp"
        loading="lazy"
        sizes="sm:100vw md:50vw lg:300px"
        class="h-full w-full object-cover transition duration-500 ease-state group-hover:scale-[1.03]"
      />
    </div>

    <div class="flex flex-col gap-4 text-start">
      <!-- Heading block -->
      <div class="flex flex-col gap-2">
        <span
          class="inline-flex self-start rounded-surface bg-primary/15 px-3 py-1.5 text-xs font-bold text-primary-deep"
        >
          {{ exhibition.category }}
        </span>
        <h3 class="text-base font-bold leading-snug text-fg">{{ exhibition.title }}</h3>
        <p class="line-clamp-2 text-sm leading-relaxed text-fg-muted">
          {{ exhibition.description }}
        </p>
      </div>

      <!-- Meta block -->
      <div class="flex flex-col gap-2">
        <!-- Location: city then pin (pin sits toward the end side). -->
        <p class="inline-flex items-center gap-1 text-sm text-fg-subtle">
          <AppIcon :path="mdiMapMarkerOutline" :size="20" />
          <span>{{ exhibition.city }}</span>
        </p>

        <!-- Price: number then the Saudi Riyal glyph. -->
        <p class="inline-flex items-center gap-1 text-xl font-bold text-fg">
          <span>{{ exhibition.price }}</span>
          <AppIcon :path="riyalPath" :size="22" :aria-label="t('common.currency_sar')" />
        </p>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { mdiMapMarkerOutline } from "@mdi/js";
import { NuxtLink } from "#components";
import type { Exhibition } from "~/types";

defineProps<{
  exhibition: Exhibition;
  /** Optional internal route; when set the whole card becomes a link. */
  to?: string;
}>();

const localePath = useLocalePath();
const { t } = useI18n();

// The new Saudi Riyal symbol as a 24×24 MDI-style path, so `AppIcon` renders it
// inline with `currentColor` and it themes with the surrounding text.
const riyalPath =
  "M20 17.6484C19.8942 18.5035 19.848 18.8745 19.4531 19.708L13.3896 20.9599C13.529 20.0591 13.7146 19.364 14.0166 18.9472L20 17.6484ZM11.5547 11.7519L13.3662 11.3593V5.63374C14.0413 4.87589 14.4565 4.53558 15.2715 4.10542V10.9453L20 9.9189C19.8943 10.7738 19.8478 11.1443 19.4531 11.9775L15.2715 12.8613V14.7851L20 13.7841C19.8942 14.6392 19.848 15.0101 19.4531 15.8437L15.2715 16.707V16.7246L13.3662 17.1181V13.2636L11.5547 13.6464V16.0761L11.5234 16.082C11.1067 16.8127 10.5183 17.6906 9.95115 18.3916L3.99998 19.5253C4.05334 18.7596 4.16446 18.3279 4.51073 17.5566L9.6494 16.4423V14.0498L4.8867 15.0576C4.94006 14.2919 5.05223 13.861 5.39842 13.0898L9.6494 12.166V4.56831C10.3245 3.81046 10.7397 3.47015 11.5547 3.03999V11.7519Z";
</script>
