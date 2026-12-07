<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ t("guide.account.visibility.title") }}</h2>

    <!-- Label leads on the start edge, switch trails on the end. -->
    <div v-for="row in rows" :key="row.key" class="flex items-center justify-between gap-3">
      <span class="text-sm text-fg">{{ row.label }}</span>
      <AppToggle
        :model-value="modelValue[row.key]"
        :aria-label="row.label"
        :disabled="disabled"
        @update:model-value="set(row.key, $event)"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { GuideVisibility } from "~/composables/useGuideAccount";

const props = defineProps<{ modelValue: GuideVisibility; disabled?: boolean }>();
const emit = defineEmits<{ "update:modelValue": [value: GuideVisibility] }>();

const { t } = useI18n();

const rows = computed(() =>
  (["searchable", "clientRequests", "companyAssignments", "showPhone"] as const).map((key) => ({
    key,
    label: t(`guide.account.visibility.${key}`),
  }))
);

function set(key: keyof GuideVisibility, value: boolean) {
  emit("update:modelValue", { ...props.modelValue, [key]: value });
}
</script>
