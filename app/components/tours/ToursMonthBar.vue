<template>
  <!-- Horizontal, swipeable month pills. Flows from the start (right in RTL). -->
  <div class="no-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1">
    <button
      v-for="month in months"
      :key="month.value"
      type="button"
      class="flex shrink-0 items-center gap-1.5 rounded-xl border px-4 py-2.5 transition"
      :class="
        modelValue === month.value
          ? 'border-primary bg-primary text-white'
          : 'border-border bg-surface hover:border-primary/40'
      "
      :aria-pressed="modelValue === month.value"
      @click="emit('update:modelValue', month.value)"
    >
      <span
        class="text-[13px] font-semibold"
        :class="modelValue === month.value ? 'text-white/80' : 'text-fg-muted'"
      >
        {{ month.count }}
      </span>
      <span
        class="text-[15px] font-bold"
        :class="modelValue === month.value ? 'text-white' : 'text-fg'"
      >
        {{ t(month.labelKey) }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { MONTH_TABS } from "~/composables/useToursCatalog";

defineProps<{ modelValue: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const { t } = useI18n();
const months = MONTH_TABS;
</script>

<style scoped>
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
