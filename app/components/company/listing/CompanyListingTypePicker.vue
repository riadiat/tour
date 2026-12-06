<template>
  <CompanySectionCard>
    <template #title>
      <h2 class="text-lg font-bold text-fg">{{ t("company.listing.picker_title") }}</h2>
    </template>

    <div class="grid gap-3 sm:grid-cols-2" role="radiogroup" :aria-label="t('company.listing.picker_title')">
      <button
        v-for="kind in KINDS"
        :key="kind"
        type="button"
        role="radio"
        :aria-checked="modelValue === kind"
        class="flex flex-col items-start gap-1.5 rounded-xl border p-4 text-start transition"
        :class="modelValue === kind ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/60'"
        @click="emit('update:modelValue', kind)"
      >
        <span class="flex items-center gap-2 font-bold text-fg">
          <span
            class="grid size-4 place-items-center rounded-full border"
            :class="modelValue === kind ? 'border-primary' : 'border-fg-subtle'"
          >
            <span v-if="modelValue === kind" class="size-2 rounded-full bg-primary" />
          </span>
          {{ t(`company.listing.kinds.${kind}.title`) }}
        </span>
        <span class="text-[13px] leading-6 text-fg-muted">{{ t(`company.listing.kinds.${kind}.body`) }}</span>
      </button>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { ListingKind } from "~/types/company";

// Tour vs. experience switch at the top of the "add" screen.
defineProps<{ modelValue: ListingKind }>();
const emit = defineEmits<{ "update:modelValue": [kind: ListingKind] }>();

const KINDS: ListingKind[] = ["tour", "experience"];
const { t } = useI18n();
</script>
