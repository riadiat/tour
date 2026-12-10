<template>
  <nav :aria-label="t('common.breadcrumb')">
    <ol class="flex flex-wrap items-center gap-1.5 text-sm">
      <li v-for="(item, i) in items" :key="i" class="flex min-w-0 items-center gap-1.5">
        <AppIcon
          v-if="i > 0"
          :path="mdiChevronLeft"
          :size="16"
          class="shrink-0 text-fg-muted ltr:rotate-180"
        />
        <NuxtLink
          v-if="item.to && i < items.length - 1"
          :to="localePath(item.to)"
          class="text-fg-muted transition hover:text-primary-deep"
        >
          {{ item.label }}
        </NuxtLink>
        <span v-else class="truncate font-bold text-fg" aria-current="page">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";

const props = defineProps<{ items: { label: string; to?: string }[] }>();

const { t } = useI18n();
const localePath = useLocalePath();

// BreadcrumbList JSON-LD mirroring the visible trail (last crumb = this page).
useBreadcrumbJsonLd(() =>
  props.items.map((item, i) => ({
    name: item.label,
    path: i < props.items.length - 1 ? item.to : undefined,
  }))
);
</script>
