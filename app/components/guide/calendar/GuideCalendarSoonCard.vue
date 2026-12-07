<template>
  <!-- A side card whose data has no endpoint yet: the title stays, the body
       says it's coming instead of showing sample values. -->
  <section class="flex flex-col gap-3 rounded-card border border-border bg-surface p-5">
    <header class="flex items-center justify-between gap-3">
      <h2 class="text-lg font-bold text-fg">{{ title }}</h2>
      <span class="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-fg-muted">
        {{ t("guide.calendar.soon") }}
      </span>
    </header>
    <p class="text-sm text-fg-muted">{{ body }}</p>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string; body: string }>();

const { t } = useI18n();
</script>
