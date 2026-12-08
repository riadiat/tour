<template>
  <!-- Sidebar filters for /workspaces. Stateless: reads the applied query and
       emits patches; the page owns the URL. Price is applied on submit so
       typing doesn't refetch on every keystroke. -->
  <div class="flex flex-col rounded-[20px] border border-border bg-surface p-5 text-start">
    <div class="flex items-center justify-between gap-3 border-b border-border pb-4">
      <h2 class="flex items-center gap-2 text-lg font-bold text-fg">
        <AppIcon :path="mdiTune" :size="22" class="text-primary-deep" />
        {{ t("workspaces.filters.title") }}
      </h2>
      <button
        v-if="hasFilters"
        type="button"
        class="text-sm text-fg-muted transition hover:text-primary-deep"
        @click="emit('reset')"
      >
        {{ t("workspaces.filters.reset") }}
      </button>
    </div>

    <!-- City -->
    <div class="filter-group">
      <label for="ws-city" class="filter-title">{{ t("workspaces.filters.city") }}</label>
      <div class="relative mt-3">
        <select
          id="ws-city"
          :value="query.city ?? ''"
          class="h-12 w-full appearance-none rounded-control border border-border bg-surface pe-10 ps-3.5 text-sm text-fg outline-none transition focus:border-primary focus:shadow-focus-teal"
          @change="onCity(($event.target as HTMLSelectElement).value)"
        >
          <option value="">{{ t("workspaces.filters.all_cities") }}</option>
          <option v-for="c in cities" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <AppIcon
          :path="mdiChevronDown"
          :size="20"
          class="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-fg-subtle"
        />
      </div>
    </div>

    <!-- Price -->
    <form class="filter-group" @submit.prevent="applyPrice">
      <span class="filter-title">{{ t("workspaces.filters.price") }}</span>
      <div class="mt-3 grid grid-cols-2 gap-3">
        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-fg-muted">{{ t("workspaces.filters.min") }}</span>
          <input
            v-model.number="minInput"
            type="number"
            inputmode="numeric"
            min="0"
            class="price-input"
            :placeholder="'0'"
          />
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-fg-muted">{{ t("workspaces.filters.max") }}</span>
          <input
            v-model.number="maxInput"
            type="number"
            inputmode="numeric"
            min="0"
            class="price-input"
            :placeholder="t('workspaces.filters.any')"
          />
        </label>
      </div>
      <button
        type="submit"
        class="mt-3 h-10 w-full rounded-control border border-primary text-sm font-bold text-primary-deep transition hover:bg-primary/10"
      >
        {{ t("workspaces.filters.apply") }}
      </button>
    </form>

    <!-- Amenities -->
    <fieldset v-if="features.length" class="filter-group">
      <legend class="filter-title float-start w-full">{{ t("workspaces.filters.amenities") }}</legend>
      <div class="clear-both flex flex-col gap-3.5 pt-3">
        <label
          v-for="f in visibleFeatures"
          :key="f.id"
          class="flex cursor-pointer items-center gap-3 text-[15px] text-fg"
        >
          <input
            type="checkbox"
            class="size-5 shrink-0 cursor-pointer rounded-md accent-primary"
            :checked="query.features.includes(f.id)"
            @change="toggleFeature(f.id)"
          />
          {{ f.title }}
        </label>
      </div>
      <button
        v-if="features.length > FEATURES_SHOWN"
        type="button"
        class="mt-4 text-sm font-bold text-primary-deep underline-offset-4 hover:underline"
        @click="showAll = !showAll"
      >
        {{ showAll ? t("workspaces.show_less") : t("workspaces.show_more") }}
      </button>
    </fieldset>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiTune } from "@mdi/js";
import type { WorkspaceQuery } from "~/composables/useWorkspaces";

const props = defineProps<{
  query: WorkspaceQuery;
  cities: { id: number; name: string }[];
  features: { id: number; title: string }[];
}>();

const emit = defineEmits<{ change: [patch: Partial<WorkspaceQuery>]; reset: [] }>();

const { t } = useI18n();

const FEATURES_SHOWN = 8;
const showAll = ref(false);

// Selected amenities always stay visible, even when the list is collapsed.
const visibleFeatures = computed(() =>
  showAll.value
    ? props.features
    : props.features.filter((f, i) => i < FEATURES_SHOWN || props.query.features.includes(f.id))
);

const hasFilters = computed(
  () => !!(props.query.city || props.query.min || props.query.max || props.query.features.length)
);

const minInput = ref<number | "">(props.query.min ?? "");
const maxInput = ref<number | "">(props.query.max ?? "");
watch(
  () => [props.query.min, props.query.max],
  ([min, max]) => {
    minInput.value = min ?? "";
    maxInput.value = max ?? "";
  }
);

function onCity(value: string) {
  emit("change", { city: value ? Number(value) : undefined });
}

function applyPrice() {
  const min = Number(minInput.value) || undefined;
  let max = Number(maxInput.value) || undefined;
  if (min && max && max < min) max = min;
  emit("change", { min, max });
}

function toggleFeature(id: number) {
  const set = new Set(props.query.features);
  if (set.has(id)) set.delete(id);
  else set.add(id);
  emit("change", { features: [...set] });
}
</script>

<style scoped>
.filter-group {
  @apply border-b border-border py-5 last:border-0 last:pb-0;
}
.filter-title {
  @apply block text-base font-bold text-fg;
}
.price-input {
  @apply h-11 w-full rounded-control border border-border bg-surface px-3 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal;
}
</style>
