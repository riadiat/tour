<template>
  <div v-if="pending" class="flex flex-col gap-3" aria-busy="true">
    <div v-for="i in rows" :key="i" class="animate-pulse rounded-[12px] bg-surface-muted" :class="rowClass" />
  </div>

  <div
    v-else-if="error"
    class="flex flex-col items-center gap-3 rounded-card border border-border bg-surface px-6 py-10 text-center"
    role="alert"
  >
    <p class="text-sm text-fg-muted">{{ t("company.common.load_error") }}</p>
    <CompanyButton variant="outline" size="sm" @click="emit('retry')">{{ t("company.common.retry") }}</CompanyButton>
  </div>

  <p
    v-else-if="empty"
    class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-sm text-fg-muted"
  >
    {{ emptyText }}
  </p>

  <slot v-else />
</template>

<script setup lang="ts">
// Loading skeleton → error with retry → empty message → the content.
withDefaults(
  defineProps<{
    pending?: boolean;
    error?: unknown;
    empty?: boolean;
    emptyText?: string;
    rows?: number;
    rowClass?: string;
  }>(),
  { rows: 4, rowClass: "h-14", emptyText: "" }
);
const emit = defineEmits<{ retry: [] }>();
const { t } = useI18n();
</script>
