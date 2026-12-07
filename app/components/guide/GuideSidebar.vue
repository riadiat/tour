<template>
  <aside class="w-full lg:w-[260px] lg:shrink-0">
    <nav class="rounded-[20px] border border-border bg-surface p-2">
      <template v-for="(item, i) in nav" :key="i">
        <!-- A hairline separates the trailing "Help" item from the rest. -->
        <hr v-if="item.spaced" class="my-2 border-border" />

        <!-- Items with a page are links; the rest have no screen yet. -->
        <component
          :is="item.to ? NuxtLink : 'button'"
          :to="item.to"
          :type="item.to ? undefined : 'button'"
          :aria-current="isActive(item) ? 'page' : undefined"
          class="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start transition"
          :class="
            isActive(item)
              ? 'bg-primary text-white'
              : 'text-fg hover:bg-bg focus-visible:bg-bg outline-none'
          "
        >
          <!-- Badge + label lead on the start (right); icon trails on the end. -->
          <span class="flex min-w-0 items-center gap-2.5">
            <span
              v-if="item.badge"
              class="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-white"
            >
              {{ item.badge }}
            </span>
            <span class="truncate text-[15px]" :class="isActive(item) ? 'font-bold' : ''">
              {{ item.label }}
            </span>
          </span>

          <AppIcon
            :path="item.icon"
            :size="22"
            class="shrink-0"
            :class="isActive(item) ? 'text-white' : 'text-fg-muted'"
          />
        </component>
      </template>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { NuxtLink } from "#components";
import type { GuideNavItem } from "~/composables/useGuideDashboard";

defineProps<{ nav: GuideNavItem[] }>();

const route = useRoute();
const localePath = useLocalePath();

// The guide home matches only exactly (every section lives under it); a
// section stays lit on its nested pages.
function isActive(item: GuideNavItem) {
  if (!item.to) return false;
  const path = route.path.replace(/\/$/, "") || "/";
  if (item.to === localePath("/guide")) return path === item.to;
  return path === item.to || path.startsWith(`${item.to}/`);
}
</script>
