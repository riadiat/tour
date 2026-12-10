<template>
  <!-- Reusable exhibition card. Presentational: pass an `exhibition` and,
       optionally, a route to link to. Logical utilities + semantic tokens keep
       it correct in both RTL/LTR and light/dark. -->
  <component
    :is="to ? NuxtLink : 'div'"
    :to="to ? localePath(to) : undefined"
    class="group flex h-full w-full flex-col gap-4 rounded-card bg-surface p-2 shadow-card transition duration-300 ease-state hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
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

    <div class="flex flex-1 flex-col gap-4 text-start">
      <!-- Heading block -->
      <div class="flex flex-col gap-2">
        <span
          class="inline-flex self-start rounded-surface bg-primary/15 px-3 py-1.5 text-xs font-bold text-primary-deep"
        >
          {{ exhibition.category }}
        </span>
        <h3 class="line-clamp-2 text-base font-bold leading-snug text-fg transition group-hover:text-primary-deep">{{ exhibition.title }}</h3>
        <p class="line-clamp-2 text-sm leading-relaxed text-fg-muted">
          {{ exhibition.description }}
        </p>
      </div>

      <!-- Meta block -->
      <div class="mt-auto flex flex-col gap-2">
        <p v-if="date" class="inline-flex items-center gap-1 text-sm text-fg-muted">
          <AppIcon :path="mdiCalendarBlankOutline" :size="18" />
          <span>{{ date }}</span>
        </p>

        <div class="flex items-center justify-between gap-3">
          <p class="inline-flex min-w-0 items-center gap-1 text-sm text-fg-muted">
            <AppIcon :path="mdiMapMarkerOutline" :size="18" class="shrink-0" />
            <span class="truncate">{{ exhibition.city }}</span>
          </p>

          <!-- Price: number then the Saudi Riyal glyph; "free" when 0. -->
          <p class="inline-flex shrink-0 items-center gap-1 text-xl font-bold text-fg">
            <template v-if="exhibition.price > 0">
              <span>{{ exhibition.price }}</span>
              <AppRiyal :size="22" />
            </template>
            <span v-else class="text-base text-success-deep">{{ t("exhibitions.free") }}</span>
          </p>
        </div>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { mdiCalendarBlankOutline, mdiMapMarkerOutline } from "@mdi/js";
import { NuxtLink } from "#components";
import type { Exhibition } from "~/types";

const props = defineProps<{
  exhibition: Exhibition;
  /** Optional internal route; when set the whole card becomes a link. */
  to?: string;
}>();

const localePath = useLocalePath();
const { t, locale } = useI18n();

const date = computed(() =>
  formatDisplayDate(props.exhibition.startsAt, locale.value, { day: "numeric", month: "long", year: "numeric", timeZone: EVENT_TIME_ZONE })
);
</script>
