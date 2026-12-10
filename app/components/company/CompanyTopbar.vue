<template>
  <header class="sticky top-0 z-40 border-b border-border bg-surface">
    <div class="flex h-16 items-center gap-3 px-4 sm:px-6 lg:h-[100px] lg:gap-6 lg:px-0">
      <!-- Mobile menu toggle (the nav rail becomes a drawer below lg). -->
      <button
        type="button"
        class="grid size-10 shrink-0 place-items-center rounded-full text-fg transition hover:bg-bg lg:hidden"
        :aria-label="t('company.open_menu')"
        @click="emit('toggle-nav')"
      >
        <AppIcon :path="mdiMenu" :size="24" />
      </button>

      <!-- Brand: on desktop it is centered over the 256px nav rail below. -->
      <NuxtLink
        :to="localePath('/')"
        class="shrink-0 lg:flex lg:w-64 lg:justify-center lg:border-e lg:border-border lg:self-stretch lg:items-center"
      >
        <NuxtImg
          src="/img/brand/logo-light.svg"
          :alt="t('brand')"
          width="108"
          height="40"
          class="h-8 w-auto lg:h-10 dark:hidden"
        />
        <NuxtImg
          src="/img/brand/logo-dark.svg"
          :alt="t('brand')"
          width="108"
          height="40"
          class="hidden h-8 w-auto lg:h-10 dark:block"
        />
      </NuxtLink>

      <div class="flex min-w-0 flex-1 items-center justify-between gap-3 lg:px-10">
        <!-- Back to the public site. -->
        <NuxtLink
          :to="localePath('/')"
          class="inline-flex items-center gap-3 text-lg font-semibold text-primary-deep transition hover:text-primary-deep"
        >
          <span class="hidden sm:inline">{{ t("company.back_home") }}</span>
          <span class="grid h-[23px] w-[25px] place-items-center rounded bg-fg-subtle/15">
            <AppIcon :path="mdiChevronLeft" :size="16" class="rtl:-scale-x-100" />
          </span>
        </NuxtLink>

        <!-- Search, alerts and avatar sit on the end edge. -->
        <div class="flex shrink-0 items-center gap-3 lg:gap-6">
          <label
            class="hidden h-[42px] w-[182px] items-center gap-1 rounded-full bg-fg-subtle/15 px-4 text-fg-muted transition focus-within:ring-2 focus-within:ring-primary-fill md:flex"
          >
            <AppIcon :path="mdiMagnify" :size="16" class="shrink-0" />
            <input
              type="search"
              :placeholder="t('company.search_placeholder')"
              :aria-label="t('company.search_placeholder')"
              class="w-full min-w-0 bg-transparent text-sm text-fg outline-none placeholder:text-fg-subtle"
            />
          </label>

          <button
            type="button"
            :aria-label="t('company.notifications')"
            class="relative grid size-10 place-items-center rounded-full bg-danger/10 text-danger-deep transition hover:bg-danger/15 lg:size-[42px]"
          >
            <AppIcon :path="mdiBellOutline" :size="20" />
            <span class="absolute end-2 top-2 size-2 rounded-full bg-danger ring-2 ring-surface" />
          </button>

          <span
            class="grid size-10 place-items-center rounded-full border border-primary bg-primary/10 text-sm font-bold text-primary-deep lg:size-[42px]"
            :title="user.company"
          >
            {{ initial }}
          </span>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { mdiMagnify, mdiBellOutline, mdiChevronLeft, mdiMenu } from "@mdi/js";
import type { CompanyUser } from "~/composables/useCompanyDashboard";

const props = defineProps<{ user: CompanyUser }>();
const emit = defineEmits<{ "toggle-nav": [] }>();

const { t } = useI18n();
const localePath = useLocalePath();

const initial = computed(() => props.user.name.trim().charAt(0));
</script>
