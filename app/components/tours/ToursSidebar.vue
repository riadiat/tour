<template>
  <div class="flex flex-col gap-4">
    <!-- Search -->
    <div
      class="flex items-center gap-3 rounded-surface bg-surface p-2 shadow-card"
    >
      <span
        class="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[7px] bg-primary text-white"
      >
        <AppIcon :path="mdiMagnify" :size="22" />
      </span>
      <input
        v-model="search"
        type="search"
        :placeholder="t('tours.search_placeholder')"
        class="w-full bg-transparent pe-2 text-start text-base text-fg outline-none placeholder:text-fg-subtle"
      />
    </div>

    <!-- Filter groups -->
    <div class="rounded-surface bg-surface p-4 shadow-card">
      <div class="divide-y divide-border">
        <div
          v-for="group in groups"
          :key="group.key"
          class="py-4 first:pt-0 last:pb-0"
        >
          <ToursFilterSection
            :group="group"
            :model-value="selection[group.key]"
            @update:model-value="emit('update', group.key, $event)"
          />
        </div>
      </div>

      <button
        type="button"
        class="mt-4 w-full rounded-surface border border-fg-muted/50 py-2.5 text-sm font-medium text-fg transition hover:border-primary hover:text-primary"
        @click="emit('reset')"
      >
        {{ t("tours.reset") }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiMagnify } from "@mdi/js";
import type { FilterGroup, FilterGroupKey, ToursSelection } from "~/composables/useToursCatalog";

defineProps<{
  groups: FilterGroup[];
  selection: ToursSelection;
}>();

const search = defineModel<string>("search", { required: true });

const emit = defineEmits<{
  update: [group: FilterGroupKey, values: string[]];
  reset: [];
}>();

const { t } = useI18n();
</script>
