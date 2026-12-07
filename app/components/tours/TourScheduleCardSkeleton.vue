<template>
  <!-- Placeholder with the exact silhouette of <TourScheduleCard> (200px cover,
       badge, title, three meta rows, two-line description, price/CTA footer),
       so swapping in real cards causes no layout shift. Decorative only. -->
  <div
    class="flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-black/5"
    aria-hidden="true"
  >
    <div class="h-[200px] w-full animate-pulse bg-surface-muted" />

    <div class="flex flex-1 flex-col gap-3 p-4">
      <span class="h-6 w-20 animate-pulse rounded-surface bg-surface-muted" />

      <div class="flex flex-col gap-2">
        <span class="h-4 w-4/5 animate-pulse rounded bg-surface-muted" />
        <span class="h-4 w-1/2 animate-pulse rounded bg-surface-muted" />
      </div>

      <ul class="flex flex-col gap-2.5">
        <li v-for="w in metaWidths" :key="w" class="flex items-center gap-2">
          <span class="h-[18px] w-[18px] shrink-0 animate-pulse rounded-full bg-surface-muted" />
          <span class="h-3.5 animate-pulse rounded bg-surface-muted" :class="w" />
        </li>
      </ul>

      <div class="flex flex-col gap-1.5">
        <span class="h-3 w-full animate-pulse rounded bg-surface-muted" />
        <span class="h-3 w-3/4 animate-pulse rounded bg-surface-muted" />
      </div>

      <div class="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
        <div class="flex flex-col gap-1.5">
          <span class="h-3 w-10 animate-pulse rounded bg-surface-muted" />
          <span class="h-4 w-28 animate-pulse rounded bg-surface-muted" />
        </div>
        <span class="h-9 w-20 animate-pulse rounded-xl bg-surface-muted" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const metaWidths = ["w-32", "w-24", "w-20"];
</script>
