<template>
  <article
    class="relative flex flex-col gap-3 rounded-[20px] border bg-surface p-5 text-start transition"
    :class="[
      mode.tone === 'featured' ? 'border-primary bg-primary/5' : 'border-border',
      mode.to && 'hover:border-primary focus-within:border-primary',
    ]"
  >
    <h3 class="font-bold text-primary-darkest">
      <!-- Stretched link: the whole card is the hit area. -->
      <NuxtLink v-if="mode.to" :to="mode.to" class="outline-none after:absolute after:inset-0 after:rounded-[20px]">
        {{ mode.title }}
      </NuxtLink>
      <template v-else>{{ mode.title }}</template>
    </h3>
    <p class="flex-1 text-sm leading-relaxed text-fg-muted">{{ mode.description }}</p>

    <!-- Featured card shows CTAs; plain cards show only the status pill. -->
    <div v-if="mode.actions" class="flex flex-col items-start gap-2">
      <button
        v-for="(action, i) in mode.actions"
        :key="i"
        type="button"
        class="rounded-lg text-sm font-semibold transition"
        :class="
          action.primary
            ? 'border border-primary px-4 py-2 text-primary-deep hover:bg-primary/10'
            : 'text-primary-deep hover:underline'
        "
      >
        {{ action.label }}
      </button>
    </div>

    <span
      v-else-if="mode.badge"
      class="inline-flex w-fit items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-deep"
    >
      {{ mode.badge }}
    </span>
  </article>
</template>

<script setup lang="ts">
import type { GuideWorkMode } from "~/composables/useGuideDashboard";

defineProps<{ mode: GuideWorkMode }>();
</script>
