<template>
  <!-- Natural flow: the first category sits on the start edge. -->
  <div v-if="items.length" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <button
      v-for="cat in items"
      :key="cat.value"
      type="button"
      class="flex flex-col items-start gap-1.5 rounded-card border bg-surface p-5 text-start transition hover:border-primary"
      :class="modelValue === cat.value ? 'border-primary shadow-focus-teal' : 'border-border'"
      :aria-pressed="modelValue === cat.value"
      @click="emit('update:modelValue', modelValue === cat.value ? '' : cat.value)"
    >
      <span class="text-base font-bold text-fg">{{ cat.title }}</span>
      <span v-if="cat.desc" class="text-meta text-fg-muted">{{ cat.desc }}</span>
      <span v-if="cat.count" class="text-meta font-semibold text-primary-deep">
        {{ t("guide.help.categories.count", { n: cat.count }) }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { HelpCategoryCard } from "~/composables/useHelpCenter";

// Shared by the guide and company help pages.
defineProps<{ modelValue: string; items: HelpCategoryCard[] }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const { t } = useI18n();
</script>
