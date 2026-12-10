<template>
  <!-- Horizontal result row: photo (start) · info · price + CTA (end).
       Stacks vertically below sm. -->
  <article
    class="group flex flex-col gap-4 rounded-[18px] border border-border bg-surface p-3 transition duration-300 ease-state hover:border-primary/50 hover:shadow-card-hover sm:flex-row sm:gap-5"
  >
    <NuxtLink
      :to="to"
      class="relative block h-52 shrink-0 overflow-hidden rounded-xl bg-primary/10 sm:h-auto sm:min-h-[220px] sm:w-[240px] xl:w-[292px]"
      tabindex="-1"
      aria-hidden="true"
    >
      <NuxtImg
        v-if="place.images[0]"
        :src="place.images[0]"
        alt=""
        width="292"
        height="236"
        format="webp"
        loading="lazy"
        sizes="100vw sm:240px xl:292px"
        class="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
      />
      <span
        v-if="!place.available"
        class="absolute start-3 top-3 rounded-surface bg-black/60 px-2.5 py-1 text-xs font-bold text-white backdrop-blur"
      >
        {{ t("workspaces.closed") }}
      </span>
    </NuxtLink>

    <div class="flex min-w-0 flex-1 flex-col gap-3 py-1 text-start sm:py-3">
      <span
        v-if="place.type"
        class="inline-flex self-start rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary-deep"
      >
        {{ place.type }}
      </span>

      <h3 class="line-clamp-2 text-xl font-bold leading-snug text-fg md:text-2xl">
        <NuxtLink :to="to" class="transition hover:text-primary-deep">{{ place.title }}</NuxtLink>
      </h3>

      <p v-if="place.location" class="flex min-w-0 items-center gap-1.5 text-sm text-fg-muted">
        <AppIcon :path="mdiMapMarkerOutline" :size="18" class="shrink-0" />
        <span class="truncate">{{ place.location }}</span>
      </p>

      <ul v-if="place.amenities.length" class="mt-auto flex flex-wrap gap-2 rounded-tile bg-bg p-1.5">
        <li
          v-for="a in place.amenities.slice(0, 4)"
          :key="a"
          class="rounded-control bg-surface px-2 py-1 text-xs text-fg-muted"
        >
          {{ a }}
        </li>
        <li v-if="place.amenities.length > 4" class="px-2 py-1 text-xs font-bold text-fg-muted">
          +{{ place.amenities.length - 4 }}
        </li>
      </ul>
    </div>

    <!-- Price + CTA: a column on sm+, a single row on mobile. -->
    <div
      class="flex items-center justify-between gap-3 border-t border-border pt-3 sm:w-[156px] sm:shrink-0 sm:flex-col sm:items-stretch sm:justify-between sm:border-0 sm:py-4 sm:pe-1 sm:ps-0"
    >
      <div v-if="place.price" class="flex flex-col text-start sm:items-end sm:text-end">
        <span class="inline-flex items-center gap-1 text-2xl font-bold text-primary-deep md:text-[28px]">
          {{ number(place.price) }} <AppRiyal :size="20" />
        </span>
        <span class="text-xs text-fg-muted">{{ t(`workspaces.per.${place.priceUnit}`) }}</span>
      </div>
      <NuxtLink
        :to="to"
        class="ms-auto inline-flex h-10 items-center justify-center rounded-tile bg-primary-fill px-5 sm:ms-0 sm:mt-auto font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        {{ t("workspaces.view_details") }}
      </NuxtLink>
    </div>
  </article>
</template>

<script setup lang="ts">
import { mdiMapMarkerOutline } from "@mdi/js";
import type { WorkspaceCard } from "~/composables/useWorkspaces";

const props = defineProps<{ place: WorkspaceCard }>();

const { t } = useI18n();
const localePath = useLocalePath();
const { number } = useMoney();

const to = computed(() => localePath(`/workspaces/${props.place.id}`));
</script>
