<template>
  <!-- Compact echo of the request. "Your request:" label leads on the start
       edge; chips wrap after it. Each chip: icon → label → optional remove ×. -->
  <div class="flex flex-wrap items-center gap-2.5">
    <span class="text-sm font-bold text-fg">{{ t("plan.suggestions.request_label") }}</span>

    <span
      v-for="chip in requestSummary"
      :key="chip.key"
      class="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-fg-muted"
    >
      <AppIcon :path="chip.icon" :size="14" class="shrink-0 text-fg-subtle" />
      <span>{{ chip.label }}</span>
      <button
        v-if="chip.removable"
        type="button"
        class="-m-2 shrink-0 rounded-full p-2 text-fg-muted transition hover:text-danger-deep focus-visible:outline-none focus-visible:text-danger-deep"
        :aria-label="t('tours.clear_all')"
        @click="removeSummaryChip(chip.key)"
      >
        <AppIcon :path="mdiClose" :size="14" />
      </button>
    </span>
  </div>
</template>

<script setup lang="ts">
import { mdiClose } from "@mdi/js";

const { t } = useI18n();
const { requestSummary, removeSummaryChip } = usePlanner();
</script>
