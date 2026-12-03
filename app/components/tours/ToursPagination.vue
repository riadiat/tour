<template>
  <nav
    v-if="totalPages > 1"
    class="flex items-center justify-center gap-1.5"
    :aria-label="t('tours.pagination')"
  >
    <!-- Prev: points toward the start (previous) edge; the chevron is mirrored
         by direction automatically since we use the logical prev/next icons. -->
    <button
      type="button"
      class="flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface text-fg-muted transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
      :disabled="modelValue === 1"
      :aria-label="t('tours.prev')"
      @click="go(modelValue - 1)"
    >
      <AppIcon :path="mdiChevronRight" :size="20" />
    </button>

    <button
      v-for="page in pages"
      :key="page"
      type="button"
      class="flex h-10 min-w-10 items-center justify-center rounded-control border px-3 text-sm font-semibold transition"
      :class="
        page === modelValue
          ? 'border-primary bg-primary text-white'
          : 'border-border bg-surface text-fg-muted hover:border-primary hover:text-primary'
      "
      :aria-current="page === modelValue ? 'page' : undefined"
      @click="go(page)"
    >
      {{ page }}
    </button>

    <button
      type="button"
      class="flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface text-fg-muted transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
      :disabled="modelValue === totalPages"
      :aria-label="t('tours.next')"
      @click="go(modelValue + 1)"
    >
      <AppIcon :path="mdiChevronLeft" :size="20" />
    </button>
  </nav>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight } from "@mdi/js";

const props = defineProps<{
  modelValue: number;
  totalPages: number;
}>();

const emit = defineEmits<{ "update:modelValue": [page: number] }>();

const { t } = useI18n();

const pages = computed(() =>
  Array.from({ length: props.totalPages }, (_, i) => i + 1)
);

function go(page: number) {
  if (page < 1 || page > props.totalPages || page === props.modelValue) return;
  emit("update:modelValue", page);
}
</script>
