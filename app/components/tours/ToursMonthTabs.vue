<template>
  <!-- Month strip: "all dates" then the next few months, flowing from the start
       edge. Scrolls sideways on narrow screens instead of wrapping. -->
  <div
    class="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
    role="group"
    :aria-label="t('tours.months_label')"
  >
    <button
      v-for="tab in tabs"
      :key="tab.value || 'all'"
      type="button"
      class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2.5 transition"
      :class="
        tab.value === month
          ? 'border-primary-fill bg-primary-fill text-white'
          : 'border-border bg-surface text-fg hover:border-primary/50'
      "
      :aria-pressed="tab.value === month"
      @click="month = tab.value"
    >
      <span class="text-ui font-bold">{{ tab.label }}</span>
      <!-- Only the active tab's count is known (the API has no per-month counts). -->
      <span
        v-if="tab.value === month && !loading"
        class="text-meta font-semibold text-white/80"
      >
        {{ count }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { MonthOption } from "~/composables/useToursCatalog";

const props = withDefaults(
  defineProps<{ options: MonthOption[]; count: number; loading?: boolean }>(),
  { loading: false }
);
const month = defineModel<string>({ required: true });

const { t } = useI18n();

const tabs = computed<MonthOption[]>(() => [
  { value: "", label: t("tours.all_dates") },
  ...props.options,
]);
</script>
