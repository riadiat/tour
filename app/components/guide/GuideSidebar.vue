<template>
  <aside class="w-full lg:w-[260px] lg:shrink-0">
    <nav class="rounded-panel border border-border bg-surface p-2">
      <template v-for="(item, i) in nav" :key="i">
        <!-- A hairline separates the trailing "Help" item from the rest. -->
        <hr v-if="item.spaced" class="my-2 border-border" />

        <!-- Items with a page are links; the rest have no screen yet. -->
        <component
          :is="item.to ? NuxtLink : 'button'"
          :to="item.to"
          :type="item.to ? undefined : 'button'"
          :aria-current="isActive(item) ? 'page' : undefined"
          class="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
          :class="
            isActive(item)
              ? 'bg-primary-fill text-white'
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
            <span class="truncate text-ui" :class="isActive(item) ? 'font-bold' : ''">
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

      <hr class="my-2 border-border" />
      <button
        type="button"
        class="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start text-danger-deep outline-none transition hover:bg-danger/10 focus-visible:bg-danger/10 focus-visible:ring-2 focus-visible:ring-danger-deep"
        @click="logout"
      >
        <span class="truncate text-ui">{{ t("guide.menu.logout") }}</span>
        <AppIcon :path="mdiLogout" :size="22" class="shrink-0" />
      </button>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { mdiLogout } from "@mdi/js";
import { NuxtLink } from "#components";
import type { GuideNavItem } from "~/composables/useGuideDashboard";

defineProps<{ nav: GuideNavItem[] }>();

const { t } = useI18n();
const { logout } = useAuth();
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
