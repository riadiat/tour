<template>
  <aside class="w-full lg:w-[260px] lg:shrink-0">
    <nav class="rounded-[20px] border border-border bg-surface p-2">
      <template v-for="(item, i) in nav" :key="i">
        <!-- A hairline separates the trailing "Help" item from the rest. -->
        <hr v-if="item.spaced" class="my-2 border-border" />

        <button
          type="button"
          class="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start transition"
          :class="
            item.active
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
            <span class="truncate text-[15px]" :class="item.active ? 'font-bold' : ''">
              {{ item.label }}
            </span>
          </span>

          <AppIcon
            :path="item.icon"
            :size="22"
            class="shrink-0"
            :class="item.active ? 'text-white' : 'text-fg-muted'"
          />
        </button>
      </template>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import type { GuideNavItem } from "~/composables/useGuideDashboard";

defineProps<{ nav: GuideNavItem[] }>();
</script>
