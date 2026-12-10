<template>
  <nav class="rounded-panel border border-border bg-surface p-2">
    <!-- Sections are links (deep-linkable, `?section=`); actions such as
         language / log out are buttons. -->
    <component
      :is="item.to ? NuxtLink : 'button'"
      v-for="(item, i) in items"
      :key="item.key ?? i"
      :to="item.to"
      :type="item.to ? undefined : 'button'"
      :aria-current="item.active ? 'page' : undefined"
      class="flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
      :class="
        item.active
          ? 'bg-primary/10'
          : 'hover:bg-bg focus-visible:bg-bg outline-none'
      "
      @click="onClick(item)"
    >
      <!-- Icon + label lead on the start (right) edge. -->
      <span class="flex items-center gap-2.5">
        <span class="text-base leading-none">{{ item.icon }}</span>
        <span
          class="text-ui"
          :class="
            item.danger
              ? 'text-danger-deep font-semibold'
              : item.active
                ? 'font-bold text-primary-darkest'
                : 'text-fg'
          "
        >
          {{ item.label }}
        </span>
      </span>

      <!-- Trailing count / offers pill. -->
      <span
        v-if="item.badge"
        class="inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold"
        :class="
          item.badgeTone === 'teal'
            ? 'bg-primary-fill text-white'
            : 'bg-accent/10 text-accent-deep'
        "
      >
        {{ item.badge }}
      </span>
    </component>
  </nav>
</template>

<script setup lang="ts">
import { NuxtLink } from "#components";
import type { ProfileNavItem } from "~/composables/useProfile";

defineProps<{ items: ProfileNavItem[] }>();
// The parent decides what each item opens (see ProfileView → onNav).
const emit = defineEmits<{ select: [ProfileNavItem] }>();

function onClick(item: ProfileNavItem) {
  emit("select", item);
}
</script>
