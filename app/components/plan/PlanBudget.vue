<template>
  <section class="flex flex-col gap-5">
    <!-- Header: label + icon on the start edge, live range value on the end. -->
    <div class="flex items-center justify-between gap-3">
      <h3 class="flex items-center gap-2 text-lg font-bold text-fg">
        <AppIcon :path="mdiWalletOutline" :size="20" class="text-fg-subtle" />
        {{ t("plan.budget.label") }}
      </h3>
      <span class="text-sm font-bold text-primary-deep">{{ budgetRangeLabel }}</span>
    </div>

    <!-- Range track. Presentational: it reflects the selected preset; the chips
         below are how a budget is chosen. Logical positioning keeps the filled
         segment anchored to the start edge (right in RTL). -->
    <div class="relative h-6" aria-hidden="true">
      <div class="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-border" />
      <div
        class="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-primary"
        :style="{ insetInlineStart: `${startPct}%`, width: `${widthPct}%` }"
      />
      <span
        v-for="pct in [startPct, startPct + widthPct]"
        :key="pct"
        class="absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-2 border-primary bg-surface shadow-card"
        :style="{ insetInlineStart: `calc(${pct}% - 10px)` }"
      />
    </div>

    <!-- Budget presets. Flexible leads on the start edge, matching the design. -->
    <div class="flex flex-wrap gap-2.5">
      <PlanChip
        v-for="preset in budgetPresets"
        :key="preset.value"
        :label="preset.label"
        :selected="activeBudget === preset.value"
        @click="selectBudget(preset)"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiWalletOutline } from "@mdi/js";
import { BUDGET_MIN, BUDGET_MAX } from "~/composables/usePlanner";

const { t } = useI18n();
const { form, budgetPresets, budgetRangeLabel, activeBudget, selectBudget } =
  usePlanner();

const span = BUDGET_MAX - BUDGET_MIN;
const startPct = computed(() => ((form.value.budgetMin - BUDGET_MIN) / span) * 100);
const widthPct = computed(
  () => ((form.value.budgetMax - form.value.budgetMin) / span) * 100
);
</script>
