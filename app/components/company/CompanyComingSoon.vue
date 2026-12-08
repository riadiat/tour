<template>
  <div
    class="grid place-items-center rounded-card border border-border bg-surface px-6 text-center"
    :class="section ? 'py-12' : 'py-16 md:py-24'"
    role="status"
  >
    <span class="grid size-16 place-items-center rounded-full bg-primary/10 text-primary-deep">
      <AppIcon :path="mdiProgressClock" :size="32" />
    </span>
    <component :is="section ? 'h2' : 'h1'" class="mt-5 text-2xl font-bold text-fg">
      {{ title ?? t("company.soon.title") }}
    </component>
    <p class="mt-2 max-w-md text-fg-muted">{{ body ?? t("company.soon.body") }}</p>
  </div>
</template>

<script setup lang="ts">
import { mdiProgressClock } from "@mdi/js";

// "Coming soon" state for dashboard screens/sections whose data isn't served
// yet. Shown instead of sample numbers, so no fabricated booking or financial
// value ever reaches a company account. `section` renders it inside a page
// (under the page header, as an h2) instead of as the whole page.
withDefaults(defineProps<{ title?: string; body?: string; section?: boolean }>(), {
  title: undefined,
  body: undefined,
  section: false,
});

const { t } = useI18n();
</script>
