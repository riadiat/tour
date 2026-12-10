<template>
  <div class="flex flex-col gap-4">
    <!-- Search -->
    <div
      class="flex items-center gap-3 rounded-surface bg-surface p-2 shadow-card transition focus-within:shadow-focus-teal focus-within:ring-1 focus-within:ring-primary-fill"
    >
      <span
        class="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-control bg-primary-fill text-white"
      >
        <AppIcon :path="mdiMagnify" :size="22" />
      </span>
      <input
        v-model="search"
        type="search"
        :placeholder="t('tours.search_placeholder')"
        :aria-label="t('tours.search_placeholder')"
        class="w-full bg-transparent text-start text-base text-fg outline-none placeholder:text-fg-subtle [&::-webkit-search-cancel-button]:hidden"
        @keydown.esc="search = ''"
      />
      <!-- Typing → small spinner until the debounced request fires; then a
           clear button once there's a term. -->
      <span
        v-if="searching"
        class="me-2 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/25 border-t-primary"
        role="status"
        :aria-label="t('tours.loading')"
      />
      <button
        v-else-if="search"
        type="button"
        class="me-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-fg-muted transition hover:bg-surface-muted hover:text-fg relative before:absolute before:-inset-1.5 before:content-['']"
        :aria-label="t('tours.search_clear')"
        @click="search = ''"
      >
        <AppIcon :path="mdiClose" :size="18" />
      </button>
    </div>

    <!-- Filter groups skeleton: the facets (and their counts) come from the
         same request as the results, so mirror their shape until it lands. -->
    <div
      v-if="loading && !groups.length"
      class="rounded-surface bg-surface p-4 shadow-card"
      aria-hidden="true"
    >
      <div class="divide-y divide-border">
        <div v-for="g in 3" :key="g" class="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
          <span class="h-4 w-28 animate-pulse rounded bg-surface-muted" />
          <div v-for="r in 3" :key="r" class="flex items-center gap-2">
            <span class="h-[18px] w-[18px] animate-pulse rounded bg-surface-muted" />
            <span class="h-3.5 flex-1 animate-pulse rounded bg-surface-muted" :class="r === 2 ? 'max-w-[55%]' : 'max-w-[70%]'" />
            <span class="h-3.5 w-6 animate-pulse rounded bg-surface-muted" />
          </div>
        </div>
      </div>
      <span class="mt-4 block h-10 w-full animate-pulse rounded-surface bg-surface-muted" />
    </div>

    <!-- Filter groups -->
    <div v-else-if="groups.length" class="rounded-surface bg-surface p-4 shadow-card">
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
        class="mt-4 w-full rounded-surface border border-fg-muted/50 py-2.5 text-sm font-medium text-fg transition hover:border-primary hover:text-primary-deep"
        @click="emit('reset')"
      >
        {{ t("tours.reset") }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiClose, mdiMagnify } from "@mdi/js";
import type { FilterGroup, FilterGroupKey, ToursSelection } from "~/composables/useToursCatalog";

withDefaults(
  defineProps<{
    groups: FilterGroup[];
    selection: ToursSelection;
    loading?: boolean;
    searching?: boolean;
  }>(),
  { loading: false, searching: false }
);

const search = defineModel<string>("search", { required: true });

const emit = defineEmits<{
  update: [group: FilterGroupKey, values: string[]];
  reset: [];
}>();

const { t } = useI18n();
</script>
