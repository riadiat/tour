<template>
  <!-- Active filter summary. Flows start→end (RTL): label, chips, then clear. -->
  <div v-if="chips.length" class="flex flex-wrap items-center gap-2">
    <span class="text-sm text-fg-muted">{{ t("tours.active_label") }}</span>

    <button
      v-for="chip in chips"
      :key="`${chip.group}:${chip.value}`"
      type="button"
      class="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary-deep transition hover:bg-primary/10"
      @click="emit('remove', chip.group, chip.value)"
    >
      <AppIcon :path="mdiClose" :size="14" class="shrink-0" />
      <span>{{ chip.label }}</span>
    </button>

    <button
      type="button"
      class="text-sm font-semibold text-primary transition hover:text-primary-deep"
      @click="emit('clear')"
    >
      {{ t("tours.clear_all") }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { mdiClose } from "@mdi/js";
import type { ActiveChip, FilterGroupKey } from "~/composables/useToursCatalog";

defineProps<{ chips: ActiveChip[] }>();

const emit = defineEmits<{
  remove: [group: FilterGroupKey, value: string];
  clear: [];
}>();

const { t } = useI18n();
</script>
