<template>
  <nav
    v-if="totalPages > 1"
    class="flex items-center justify-center gap-1.5"
    :aria-label="t('tours.pagination')"
    :class="{ 'pointer-events-none opacity-60': disabled }"
    :aria-busy="disabled"
  >
    <!-- Prev: points toward the start (previous) edge; the chevron is mirrored
         by direction automatically since we use the logical prev/next icons. -->
    <button
      type="button"
      class="flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface text-fg-muted transition hover:border-primary hover:text-primary-deep disabled:cursor-not-allowed disabled:opacity-40"
      :disabled="modelValue === 1"
      :aria-label="t('tours.prev')"
      @click="go(modelValue - 1)"
    >
      <AppIcon :path="mdiChevronRight" :size="20" class="ltr:-scale-x-100" />
    </button>

    <template v-for="(page, i) in pages" :key="page ?? `gap-${i}`">
      <span
        v-if="page === null"
        class="flex h-10 min-w-6 items-end justify-center pb-2 text-sm text-fg-muted"
        aria-hidden="true"
      >…</span>
      <button
        v-else
        type="button"
        class="flex h-10 min-w-10 items-center justify-center rounded-control border px-3 text-sm font-semibold transition"
        :class="
          page === modelValue
            ? 'border-primary-fill bg-primary-fill text-white'
            : 'border-border bg-surface text-fg-muted hover:border-primary hover:text-primary-deep'
        "
        :aria-current="page === modelValue ? 'page' : undefined"
        @click="go(page)"
      >
        {{ page }}
      </button>
    </template>

    <button
      type="button"
      class="flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface text-fg-muted transition hover:border-primary hover:text-primary-deep disabled:cursor-not-allowed disabled:opacity-40"
      :disabled="modelValue === totalPages"
      :aria-label="t('tours.next')"
      @click="go(modelValue + 1)"
    >
      <AppIcon :path="mdiChevronLeft" :size="20" class="ltr:-scale-x-100" />
    </button>
  </nav>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight } from "@mdi/js";

const props = withDefaults(
  defineProps<{
    modelValue: number;
    totalPages: number;
    /** While a page is loading, block further clicks. */
    disabled?: boolean;
  }>(),
  { disabled: false }
);

const emit = defineEmits<{ "update:modelValue": [page: number] }>();

const { t } = useI18n();

// First, last and a window around the current page; gaps collapse to an
// ellipsis (null) so long result sets don't overflow on mobile.
const pages = computed<(number | null)[]>(() => {
  const total = props.totalPages;
  const current = props.modelValue;
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | null)[] = [1];
  const from = Math.max(2, current - 1);
  const to = Math.min(total - 1, current + 1);
  if (from > 2) out.push(null);
  for (let p = from; p <= to; p++) out.push(p);
  if (to < total - 1) out.push(null);
  out.push(total);
  return out;
});

function go(page: number) {
  if (props.disabled || page < 1 || page > props.totalPages || page === props.modelValue) return;
  emit("update:modelValue", page);
}
</script>
