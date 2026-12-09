<template>
  <!-- Natural flow: the first category sits on the start edge. -->
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <button
      v-for="cat in HELP_CATEGORIES"
      :key="cat"
      type="button"
      class="flex flex-col items-start gap-1.5 rounded-card border bg-surface p-5 text-start transition hover:border-primary"
      :class="modelValue === cat ? 'border-primary shadow-focus-teal' : 'border-border'"
      :aria-pressed="modelValue === cat"
      @click="emit('update:modelValue', modelValue === cat ? '' : cat)"
    >
      <span class="text-base font-bold text-fg">{{ t(`guide.help.categories.${cat}.title`) }}</span>
      <span class="text-[13px] text-fg-muted">{{ t(`guide.help.categories.${cat}.desc`) }}</span>
      <span v-if="counts[cat]" class="text-[13px] font-semibold text-primary">
        {{ t("guide.help.categories.count", { n: counts[cat] }) }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { HELP_CATEGORIES } from "~/composables/useGuideHelp";
import type { HelpCategory } from "~/composables/useGuideHelp";

defineProps<{ modelValue: HelpCategory | ""; counts: Partial<Record<HelpCategory, number>> }>();
const emit = defineEmits<{ "update:modelValue": [value: HelpCategory | ""] }>();

const { t } = useI18n();
</script>
