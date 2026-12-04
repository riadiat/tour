<template>
  <header
    class="flex flex-col-reverse gap-3 sm:flex-row sm:items-start sm:justify-between"
  >
    <div class="text-start">
      <h1 class="text-3xl font-bold text-primary-darkest">
        {{ t("guide.greeting", { name: user.name }) }} 👋
      </h1>
      <p class="mt-1.5 text-sm text-fg-muted sm:text-base">{{ user.subtitle }}</p>
    </div>

    <!-- Availability pill sits on the end (left) edge, top-aligned. -->
    <span
      class="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary-deep"
    >
      <span class="size-2 rounded-full bg-primary" />
      {{ user.availability }}
    </span>
  </header>
</template>

<script setup lang="ts">
import type { GuideUser } from "~/composables/useGuideDashboard";

defineProps<{ user: GuideUser }>();

const { t } = useI18n();
</script>
