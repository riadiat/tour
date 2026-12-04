<template>
  <header class="border-b border-border bg-surface">
    <div
      class="mx-auto flex max-w-container items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8"
    >
      <!-- Brand leads on the start (right) edge. -->
      <NuxtLink :to="localePath('/')" class="shrink-0">
        <NuxtImg
          src="/brand/logo-dark.svg"
          :alt="t('guide.brand')"
          width="104"
          height="36"
          class="h-9 w-auto dark:hidden"
        />
        <NuxtImg
          src="/brand/logo-light.svg"
          :alt="t('guide.brand')"
          width="104"
          height="36"
          class="hidden h-9 w-auto dark:block"
        />
      </NuxtLink>

      <!-- Back-to-site link: centered, text hidden on the narrowest screens. -->
      <NuxtLink
        :to="localePath('/')"
        class="mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-primary-deep transition hover:bg-primary/10"
      >
        <span class="hidden sm:inline">{{ t("guide.back_home") }}</span>
        <AppIcon :path="mdiChevronLeft" :size="18" />
      </NuxtLink>

      <!-- Search + alerts + avatar sit on the end (left) edge. -->
      <div class="flex shrink-0 items-center gap-2 sm:gap-3">
        <label
          class="hidden items-center gap-2 rounded-full border border-border bg-bg px-3 py-2 text-fg-muted md:flex"
        >
          <AppIcon :path="mdiMagnify" :size="18" />
          <input
            type="search"
            :placeholder="t('guide.search_placeholder')"
            class="w-32 bg-transparent text-sm text-fg outline-none placeholder:text-fg-subtle lg:w-44"
          />
        </label>

        <button
          type="button"
          :aria-label="t('guide.notifications')"
          class="relative grid size-10 place-items-center rounded-full border border-border bg-bg text-fg-muted transition hover:text-primary-deep"
        >
          <AppIcon :path="mdiBellOutline" :size="20" />
          <span
            class="absolute end-1.5 top-1.5 size-2 rounded-full bg-accent ring-2 ring-surface"
          />
        </button>

        <span
          class="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-white"
        >
          {{ initial }}
        </span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { mdiMagnify, mdiBellOutline, mdiChevronLeft } from "@mdi/js";
import type { GuideUser } from "~/composables/useGuideDashboard";

const props = defineProps<{ user: GuideUser }>();

const { t } = useI18n();
const localePath = useLocalePath();

const initial = computed(() => props.user.name.trim().charAt(0));
</script>
