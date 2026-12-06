<template>
  <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div class="min-w-0">
      <!-- Breadcrumb: naturally ordered, separators auto-flip with the locale dir. -->
      <nav v-if="breadcrumb?.length" class="mb-2 flex flex-wrap items-center gap-1.5 text-sm text-fg-muted">
        <template v-for="(crumb, i) in breadcrumb" :key="i">
          <NuxtLink
            v-if="crumb.to"
            :to="crumb.to"
            class="transition hover:text-primary-deep"
          >
            {{ crumb.label }}
          </NuxtLink>
          <span v-else class="text-fg">{{ crumb.label }}</span>
          <AppIcon
            v-if="i < breadcrumb.length - 1"
            :path="mdiChevronLeft"
            :size="16"
            class="shrink-0 text-fg-subtle ltr:-scale-x-100"
          />
        </template>
      </nav>

      <div class="flex flex-wrap items-center gap-3">
        <h1 class="text-2xl font-bold text-fg md:text-[28px]">{{ title }}</h1>
        <slot name="badge" />
      </div>
      <p v-if="subtitle" class="mt-1.5 text-sm text-fg-muted md:text-base">{{ subtitle }}</p>
    </div>

    <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2.5">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";

export interface Crumb {
  label: string;
  to?: string;
}

defineProps<{
  title: string;
  subtitle?: string;
  breadcrumb?: Crumb[];
}>();
</script>
