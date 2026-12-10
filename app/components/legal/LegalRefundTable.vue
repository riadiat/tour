<template>
  <div class="overflow-hidden rounded-card border border-border">
    <table class="w-full border-collapse">
      <thead>
        <tr class="bg-surface-muted">
          <th
            scope="col"
            class="px-4 py-4 text-start text-base font-bold text-fg md:px-6 md:text-lg"
          >
            {{ t("legal.refund.col_when") }}
          </th>
          <th
            scope="col"
            class="px-4 py-4 text-end text-base font-bold text-fg md:px-6 md:text-lg"
          >
            {{ t("legal.refund.col_refund") }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in rows" :key="i" class="border-t border-border">
          <td
            class="px-4 py-4 text-start text-[0.9375rem] text-fg md:px-6 md:text-base"
          >
            {{ row.when }}
          </td>
          <td
            class="px-4 py-4 text-end text-[0.9375rem] font-semibold text-primary-deep md:px-6 md:text-base"
          >
            {{ row.refund }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  /** Policy rows: when the booking was cancelled and how much is refunded. */
  rows: { when: string; refund: string }[];
}>();

const { t } = useI18n();
</script>
