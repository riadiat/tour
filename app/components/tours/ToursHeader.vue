<template>
  <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <!-- Title + count (start edge = right in RTL) -->
    <div class="text-start">
      <h1 class="text-3xl font-bold text-fg md:text-4xl">{{ t("tours.title") }}</h1>
      <p class="mt-1 text-lg text-fg-muted">{{ t("tours.count", { count }) }}</p>
    </div>

    <!-- Sort + view controls (end edge on desktop = left in RTL) -->
    <div class="flex items-center gap-3">
      <!-- View toggle -->
      <div class="flex items-center gap-1 rounded-control border border-border p-1">
        <button
          v-for="opt in views"
          :key="opt.value"
          type="button"
          class="flex h-8 w-8 items-center justify-center rounded-[5px] transition"
          :class="
            view === opt.value
              ? 'bg-primary text-white'
              : 'text-fg-subtle hover:text-fg'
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
        class="relative flex items-center rounded-control border border-border bg-surface ps-3 pe-9"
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
          class="pointer-events-none absolute end-2.5 text-fg-subtle"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiViewGridOutline, mdiFormatListBulletedSquare } from "@mdi/js";
import { SORT_OPTIONS } from "~/composables/useToursCatalog";

defineProps<{ count: number }>();

const sort = defineModel<string>("sort", { required: true });
const view = defineModel<"grid" | "list">("view", { required: true });

const { t } = useI18n();
const sortOptions = SORT_OPTIONS;

const views = [
  { value: "grid" as const, icon: mdiViewGridOutline, labelKey: "tours.view_grid" },
  { value: "list" as const, icon: mdiFormatListBulletedSquare, labelKey: "tours.view_list" },
];
</script>
