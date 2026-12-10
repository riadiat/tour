<template>
  <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <!-- Title + count (start edge = right in RTL) -->
    <div class="text-start">
      <h1 class="text-3xl font-bold text-fg md:text-4xl">{{ t("tours.title") }}</h1>
      <span
        v-if="loading"
        class="mt-2.5 block h-5 w-40 animate-pulse rounded bg-surface-muted"
        aria-hidden="true"
      />
      <p v-else class="mt-1 text-lg text-fg-muted" aria-live="polite">
        {{ t("tours.count", { count }, count) }}
      </p>
    </div>

    <!-- Sort + view controls (end edge on desktop = left in RTL) -->
    <div class="hero-in hero-in-1 flex items-center gap-3">
      <!-- View toggle -->
      <div class="flex items-center gap-1 rounded-control border border-border p-1">
        <button
          v-for="opt in views"
          :key="opt.value"
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-[5px] transition md:h-8 md:w-8"
          :class="
            view === opt.value
              ? 'bg-primary-fill text-white'
              : 'text-fg-muted hover:text-fg'
          "
          :aria-label="t(opt.labelKey)"
          :aria-pressed="view === opt.value"
          @click="view = opt.value"
        >
          <AppIcon :path="opt.icon" :size="18" />
        </button>
      </div>

      <!-- Sort -->
      <div
        class="relative flex items-center rounded-control border border-border bg-surface ps-3 pe-9 transition focus-within:border-primary focus-within:shadow-focus-teal"
      >
        <select
          v-model="sort"
          class="w-full appearance-none bg-transparent py-2 text-sm text-fg-muted outline-none"
          :aria-label="t('tours.sort_label')"
        >
          <option v-for="opt in sortOptions" :key="opt.value" :value="opt.value">
            {{ t("tours.sort_label") }} : {{ t(opt.labelKey) }}
          </option>
        </select>
        <AppIcon
          :path="mdiChevronDown"
          :size="18"
          class="pointer-events-none absolute end-2.5 text-fg-muted"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiViewGridOutline, mdiFormatListBulletedSquare } from "@mdi/js";
import { SORT_OPTIONS } from "~/composables/useToursCatalog";

withDefaults(defineProps<{ count: number; loading?: boolean }>(), { loading: false });

const sort = defineModel<string>("sort", { required: true });
const view = defineModel<"grid" | "list">("view", { required: true });

const { t } = useI18n();
const sortOptions = SORT_OPTIONS;

const views = [
  { value: "grid" as const, icon: mdiViewGridOutline, labelKey: "tours.view_grid" },
  { value: "list" as const, icon: mdiFormatListBulletedSquare, labelKey: "tours.view_list" },
];
</script>
