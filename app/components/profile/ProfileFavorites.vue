<template>
  <section
    class="flex h-full flex-col gap-3.5 rounded-[20px] border border-border bg-surface p-5 sm:p-6"
  >
    <!-- Title on the start (right); total on the end. -->
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-xl font-bold text-primary-darkest">
        {{ t("profile.favorites_title") }}
      </h2>
      <!-- On the dashboard the total links to the full list (`?section=favorites`). -->
      <NuxtLink
        v-if="viewAllTo && count > favorites.length"
        :to="viewAllTo"
        class="text-sm font-semibold text-primary-deep transition hover:text-primary"
      >
        {{ t("profile.view_all", { count }) }}
      </NuxtLink>
      <span
        v-else-if="count"
        class="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-deep"
      >
        {{ count }}
      </span>
    </div>

    <!-- Empty state: a new account has no favorites (never demo content). -->
    <div v-if="!favorites.length" class="flex flex-1 flex-col items-start justify-center gap-3 py-4 text-start">
      <p class="text-sm text-fg-muted">{{ t("profile.favorites_empty") }}</p>
      <NuxtLink
        :to="localePath('/tours')"
        class="text-sm font-semibold text-primary-deep transition hover:text-primary"
      >
        {{ t("profile.favorites_browse") }}
      </NuxtLink>
    </div>

    <div v-else class="grid grid-cols-3 gap-3">
      <NuxtLink
        v-for="(item, i) in favorites"
        :key="item.id ?? i"
        :to="item.id ? localePath(`/tours/${item.id}`) : undefined"
        class="flex flex-col items-start gap-1.5 text-start"
      >
        <NuxtImg
          v-if="item.image"
          :src="item.image"
          :alt="item.title"
          width="130"
          height="110"
          format="webp"
          loading="lazy"
          class="h-24 w-full rounded-[14px] object-cover sm:h-28"
        />
        <div v-else class="h-24 w-full rounded-[14px] bg-primary/10 sm:h-28" />
        <p class="w-full truncate text-sm font-bold text-fg">{{ item.title }}</p>
        <p v-if="item.price" class="text-[13px] text-fg-muted">{{ item.price }}</p>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Favorite } from "~/composables/useProfile";
import type { RouteLocationRaw } from "vue-router";

defineProps<{ favorites: Favorite[]; count: number; viewAllTo?: RouteLocationRaw }>();

const { t } = useI18n();
const localePath = useLocalePath();
</script>
