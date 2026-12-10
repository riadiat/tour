<template>
  <!-- Footer: reassurance note on the start edge, the two CTAs on the end.
       Stacks on mobile; the note drops below the buttons there. -->
  <div
    class="flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between"
  >
    <p class="flex items-start gap-2 text-sm text-fg-muted">
      <AppIcon :path="mdiInformationOutline" :size="18" class="mt-0.5 shrink-0 text-fg-subtle" />
      <span>{{ t("plan.actions.note") }}</span>
    </p>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-xl border border-accent px-6 py-3 text-sm font-bold text-accent-deep transition hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        @click="$emit('custom')"
      >
        {{ t("plan.actions.custom") }}
      </button>
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-xl bg-primary-fill px-7 py-3 text-sm font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        @click="$emit('suggest')"
      >
        {{ t("plan.actions.suggest") }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiInformationOutline } from "@mdi/js";

defineEmits<{ suggest: []; custom: [] }>();

const { t } = useI18n();
</script>
