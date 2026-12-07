<template>
  <div class="overflow-hidden rounded-card border border-border bg-surface">
    <!-- Scrolls horizontally on narrow screens instead of crushing columns. -->
    <div class="overflow-x-auto">
      <table class="w-full text-start" :style="{ minWidth }">
        <thead class="bg-surface-muted">
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              scope="col"
              class="px-3 py-3 text-start text-xs font-semibold text-fg-muted first:ps-5 last:pe-5"
              :class="col.class"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, i) in rows"
            :key="rowKey ? String(row[rowKey]) : i"
            :class="[striped && 'even:bg-surface-muted/60', divided && 'border-t border-border']"
          >
            <td
              v-for="col in columns"
              :key="col.key"
              class="px-3 py-3.5 text-sm text-fg first:ps-5 last:pe-5"
              :class="col.class"
            >
              <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
                {{ row[col.key] ?? "—" }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <!-- Optional bar under the rows (pagination, totals). -->
    <div v-if="$slots.footer" class="border-t border-border px-5 py-3">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts" generic="T extends Record<string, any>">
// Generic data table for the dashboard (travelers, payments, reports).
// Columns are declared once; any cell can be overridden via a
// `#cell-<key>="{ row, value }"` slot, so screens own presentation of their
// own fields without forking the table.
export interface TableColumn {
  key: string;
  label: string;
  /** Width / alignment classes for both header and body cells, e.g. "w-[120px]". */
  class?: string;
}

withDefaults(
  defineProps<{
    columns: TableColumn[];
    rows: T[];
    /** Row field used as the v-for key. */
    rowKey?: keyof T;
    /** Below this width the table scrolls horizontally. */
    minWidth?: string;
    /** Hairline between rows (reports) instead of zebra only. */
    divided?: boolean;
    /** Zebra rows (default); off for tables that only use dividers. */
    striped?: boolean;
  }>(),
  { minWidth: "760px", divided: false, striped: true }
);
</script>
