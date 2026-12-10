<template>
  <NuxtLink
    :to="item.to"
    class="flex min-h-11 items-center gap-3 rounded-surface px-3 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
    :class="active ? 'bg-primary-fill text-white' : 'text-fg hover:bg-bg'"
    :aria-current="active ? 'page' : undefined"
  >
    <AppIcon :path="item.icon" :size="16" class="shrink-0" />
    <span class="truncate">{{ item.label }}</span>
    <span
      v-if="item.badge"
      class="rounded-tile bg-accent px-2 py-px text-xs font-bold leading-normal text-white"
    >
      {{ item.badge }}
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { CompanyNavItem } from "~/composables/useCompanyDashboard";

// A single nav-rail entry: icon, label, optional count badge.
defineProps<{ item: CompanyNavItem; active: boolean }>();
</script>
