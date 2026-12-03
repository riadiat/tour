<template>
  <!-- Fallback CTA banner: copy leads on the start edge, action on the end. -->
  <div
    class="flex flex-col gap-5 rounded-card border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between md:p-8"
  >
    <div class="flex flex-col gap-1.5 text-start">
      <h3 class="text-xl font-bold text-fg">{{ t("plan.custom.title") }}</h3>
      <p class="max-w-2xl text-sm leading-relaxed text-fg-muted">{{ t("plan.custom.body") }}</p>
    </div>

    <button
      type="button"
      class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition hover:bg-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      @click="$emit('custom')"
    >
      <AppIcon :path="mdiSendOutline" :size="18" />
      {{ t("plan.custom.cta") }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { mdiSendOutline } from "@mdi/js";

defineEmits<{ custom: [] }>();

const { t } = useI18n();
</script>
