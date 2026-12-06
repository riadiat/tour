<template>
  <dl class="flex flex-col gap-3 text-sm">
    <div
      v-for="row in rows"
      :key="row.label"
      class="flex items-baseline justify-between gap-4"
      :class="row.total && 'mt-1 border-t border-border pt-4'"
    >
      <dt class="text-fg-muted">{{ row.label }}</dt>
      <dd class="text-end text-fg" :class="row.total && 'font-bold'">{{ row.value }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
// Label/value rows (price breakdowns, customer details). A `total` row gets a
// hairline above it and a bold value.
export interface KeyValueRow {
  label: string;
  value: string;
  total?: boolean;
}

defineProps<{ rows: KeyValueRow[] }>();
</script>
