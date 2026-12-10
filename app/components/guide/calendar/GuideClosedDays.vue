<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <!-- Title leads on the start edge; the add action trails on the end. -->
    <header class="flex items-center justify-between gap-3">
      <h2 class="text-lg font-bold text-fg">{{ t("guide.calendar.closed.title") }}</h2>
      <button
        type="button"
        class="text-sm font-semibold text-primary-deep transition hover:text-primary-deep"
        @click="$emit('add')"
      >
        + {{ t("guide.calendar.closed.add") }}
      </button>
    </header>

    <ul v-if="days.length" class="flex flex-col gap-4">
      <li v-for="day in days" :key="day.date" class="flex items-center justify-between gap-3">
        <span class="min-w-0 text-sm font-bold text-fg">{{ label(day.date) }}</span>
        <button
          v-if="day.date >= today"
          type="button"
          class="shrink-0 text-meta font-semibold text-danger-deep transition hover:opacity-80 disabled:opacity-50"
          :disabled="saving.has(day.date)"
          :aria-label="`${t('guide.calendar.closed.remove')} — ${label(day.date)}`"
          @click="$emit('remove', day.date)"
        >
          {{ t("guide.calendar.closed.remove") }}
        </button>
      </li>
    </ul>
    <p v-else class="text-sm text-fg-muted">{{ t("guide.calendar.closed.empty") }}</p>
  </section>
</template>

<script setup lang="ts">
import type { CalendarDay } from "~/composables/useGuideCalendar";
import { fromIso } from "~/composables/useGuideCalendar";

defineProps<{ days: CalendarDay[]; today: string; saving: Set<string> }>();
defineEmits<{ add: []; remove: [date: string] }>();

const { t, locale } = useI18n();

// "الجمعة 4 ديسمبر" — weekday and date joined by a space (Intl would add a comma).
function label(date: string) {
  const d = fromIso(date);
  const opts = { timeZone: "UTC", numberingSystem: "latn" } as const;
  const weekday = formatDisplayDate(d, locale.value, { ...opts, weekday: "long" });
  return `${weekday} ${formatDisplayDate(d, locale.value, { ...opts, day: "numeric", month: "long" })}`;
}
</script>
