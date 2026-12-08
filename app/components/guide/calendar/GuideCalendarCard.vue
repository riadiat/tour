<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-4 sm:p-5">
    <!-- Month + arrows lead on the start edge; the view switch trails on the end. -->
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3.5">
        <h2 class="text-xl font-bold text-fg">{{ heading }}</h2>
        <div class="flex items-center gap-1.5">
          <button type="button" :class="arrowClass" :aria-label="t('guide.calendar.prev')" @click="$emit('step', -1)">
            <AppIcon :path="mdiChevronRight" :size="18" class="ltr:-scale-x-100" />
          </button>
          <button type="button" :class="arrowClass" :aria-label="t('guide.calendar.next')" @click="$emit('step', 1)">
            <AppIcon :path="mdiChevronLeft" :size="18" class="ltr:-scale-x-100" />
          </button>
        </div>
      </div>

      <div class="flex items-center gap-1.5" role="group" :aria-label="t('guide.calendar.view_label')">
        <button
          v-for="v in VIEWS"
          :key="v"
          type="button"
          :aria-pressed="view === v"
          class="rounded-lg px-3 py-1.5 text-[13px] font-semibold transition"
          :class="view === v ? 'bg-primary-darkest text-white' : 'border border-border text-fg hover:border-primary'"
          @click="$emit('update:view', v)"
        >
          {{ t(`guide.calendar.views.${v}`) }}
        </button>
      </div>
    </header>

    <!-- Day view: one wide card with the day's details. -->
    <div v-if="view === 'day'" class="flex flex-col gap-3">
      <GuideCalendarDay
        :day="dayOf(focus)"
        :today="today"
        :in-month="true"
        :busy="saving.has(focus)"
        :off-label="offLabel"
        large
        @toggle="$emit('toggle', $event)"
      />
    </div>

    <template v-else>
      <!-- Weekday names; the grid flows with the page direction, Sunday first. -->
      <div class="grid grid-cols-7 gap-1.5 sm:gap-2" aria-hidden="true">
        <span v-for="name in weekdayNames" :key="name.long" class="truncate text-center text-xs font-semibold text-fg-muted">
          <span class="hidden sm:inline">{{ name.long }}</span>
          <span class="sm:hidden">{{ name.narrow }}</span>
        </span>
      </div>

      <div class="flex flex-col gap-1.5 sm:gap-2">
        <div v-for="(week, w) in weeks" :key="w" class="grid grid-cols-7 gap-1.5 sm:gap-2">
          <GuideCalendarDay
            v-for="date in week"
            :key="date"
            :day="dayOf(date)"
            :today="today"
            :in-month="view === 'week' || date.startsWith(month)"
            :busy="saving.has(date)"
            :off-label="offLabel"
            @toggle="$emit('toggle', $event)"
          />
        </div>
      </div>
    </template>

    <!-- Legend: own tours lead on the start edge, as in the design. -->
    <ul class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <li v-for="item in legend" :key="item.key" class="flex items-center gap-1.5 text-xs text-fg">
        <span class="size-2.5 shrink-0 rounded-full" :class="item.dot" />
        {{ item.label }}
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight } from "@mdi/js";
import type { CalendarDay, CalendarView } from "~/composables/useGuideCalendar";
import { fromIso, monthWeeks, weekOf } from "~/composables/useGuideCalendar";

const props = defineProps<{
  focus: string;
  month: string;
  today: string;
  view: CalendarView;
  dayOf: (date: string) => CalendarDay;
  saving: Set<string>;
  /** "Unavailable" in the guide's grammatical gender. */
  offLabel: string;
}>();

defineEmits<{
  step: [dir: -1 | 1];
  toggle: [day: CalendarDay];
  "update:view": [view: CalendarView];
}>();

const { t, locale } = useI18n();

const VIEWS: CalendarView[] = ["day", "week", "month"];

const arrowClass =
  "grid size-[46px] place-items-center rounded-[10px] border border-fg-subtle/50 bg-surface text-fg transition hover:border-primary hover:text-primary-deep";

const weeks = computed(() => (props.view === "week" ? [weekOf(props.focus)] : monthWeeks(props.focus)));

const heading = computed(() =>
  formatDisplayDate(
    fromIso(props.focus),
    locale.value,
    props.view === "day"
      ? { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC", numberingSystem: "latn" }
      : { month: "long", year: "numeric", timeZone: "UTC", numberingSystem: "latn" }
  )
);

// 2026-11-29 is a Sunday: format the seven days from there.
const weekdayNames = computed(() =>
  weekOf("2026-11-29").map((d) => ({
    long: formatDisplayDate(fromIso(d), locale.value, { weekday: "long", timeZone: "UTC" }),
    narrow: formatDisplayDate(fromIso(d), locale.value, { weekday: "narrow", timeZone: "UTC" }),
  }))
);

const legend = computed(() => [
  { key: "own", label: t("guide.calendar.legend.own"), dot: "bg-success" },
  { key: "company", label: t("guide.calendar.legend.company"), dot: "bg-info" },
  { key: "offer", label: t("guide.calendar.legend.offer"), dot: "bg-[#6941c6]" },
  { key: "pending", label: t("guide.calendar.legend.pending"), dot: "bg-accent" },
  { key: "off", label: props.offLabel, dot: "bg-fg-subtle" },
]);
</script>
