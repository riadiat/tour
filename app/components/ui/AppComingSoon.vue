<template>
  <!-- Public-site "not available yet" state: shown instead of sample content
       when the backend doesn't serve a feature yet. Optional link back. -->
  <div
    class="grid place-items-center rounded-card border border-border bg-surface px-6 py-14 text-center md:py-20"
    role="status"
  >
    <span class="grid size-16 place-items-center rounded-full bg-primary/10 text-primary-deep">
      <AppIcon :path="mdiProgressClock" :size="32" />
    </span>
    <component :is="heading" class="mt-5 text-2xl font-bold text-fg">{{ title ?? t("common.soon.title") }}</component>
    <p class="mt-2 max-w-md text-fg-muted">{{ body ?? t("common.soon.body") }}</p>
    <NuxtLink
      v-if="to && cta"
      :to="to"
      class="mt-6 rounded-control bg-primary-fill px-6 py-3 font-bold text-white transition hover:bg-primary-fill-hover"
    >
      {{ cta }}
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { mdiProgressClock } from "@mdi/js";

withDefaults(
  defineProps<{ title?: string; body?: string; to?: string; cta?: string; heading?: "h1" | "h2" }>(),
  { title: undefined, body: undefined, to: undefined, cta: undefined, heading: "h2" }
);

const { t } = useI18n();
</script>
