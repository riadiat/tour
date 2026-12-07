<template>
  <section
    class="flex h-full flex-col gap-3.5 rounded-[20px] border border-border bg-surface p-5 sm:p-6"
  >
    <!-- Title on the start (right); "view all" on the end. -->
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-xl font-bold text-primary-darkest">
        {{ t("profile.favorites_title") }}
      </h2>
      <button
        type="button"
        class="text-sm font-semibold text-primary-deep transition hover:text-primary"
      >
        {{ t("profile.view_all", { count }) }}
      </button>
    </div>

    <div class="grid grid-cols-3 gap-3">
      <article
        v-for="(item, i) in favorites"
        :key="i"
        class="flex flex-col items-start gap-1.5 text-start"
      >
        <NuxtImg
          :src="item.image"
          :alt="item.title"
          width="130"
          height="110"
          format="webp"
          loading="lazy"
          class="h-24 w-full rounded-[14px] object-cover sm:h-28"
        />
        <p class="w-full truncate text-sm font-bold text-fg">{{ item.title }}</p>
        <p class="text-[13px] text-fg-muted">{{ item.price }}</p>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Favorite } from "~/composables/useProfile";

defineProps<{ favorites: Favorite[]; count: number }>();

const { t } = useI18n();
</script>
