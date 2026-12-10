<template>
  <component
    :is="editable ? 'button' : 'div'"
    :type="editable ? 'button' : undefined"
    :aria-pressed="editable ? !day.available : undefined"
    :aria-label="editable ? ariaLabel : undefined"
    :title="editable ? hint : undefined"
    :aria-busy="busy || undefined"
    class="flex min-w-0 flex-col items-start gap-1 overflow-hidden rounded-tile text-start transition"
    :class="[
      large ? 'min-h-[160px] p-4' : 'h-[72px] p-1.5 sm:h-[86px] sm:p-2',
      isToday ? 'border-2 border-primary' : 'border border-border',
      !day.available ? 'bg-surface-muted' : 'bg-surface',
      editable ? 'cursor-pointer hover:border-primary focus-visible:shadow-focus-teal outline-none' : '',
      busy ? 'animate-pulse' : '',
    ]"
    @click="editable && !busy && $emit('toggle', day)"
  >
    <span
      class="text-sm font-semibold"
      :class="isToday ? 'text-primary-deep' : inMonth ? 'text-fg' : 'text-fg-muted'"
    >
      {{ number }}
    </span>

    <span v-if="isToday" class="text-xs font-semibold text-primary-deep" :class="large ? '' : 'hidden sm:block'">
      {{ t("guide.calendar.today") }}
    </span>
    <!-- The PUT can take a few seconds: say so, so the day isn't clicked again. -->
    <span v-if="busy" class="truncate text-xs font-semibold text-primary-deep" role="status">
      {{ t("guide.calendar.saving") }}
    </span>
    <span v-else-if="!day.available" class="truncate text-xs text-fg-muted" :class="large ? '' : 'hidden sm:block'">
      {{ offLabel }}
    </span>

    <!-- Phones: too narrow for labels, so each event is a coloured dot. -->
    <span v-if="!large && day.events.length" class="flex flex-wrap gap-1 sm:hidden" aria-hidden="true">
      <span v-for="(ev, i) in day.events.slice(0, 4)" :key="i" class="size-2 rounded-full" :class="DOTS[ev.kind]" />
    </span>

    <span
      v-for="(ev, i) in shown"
      :key="i"
      class="max-w-full truncate rounded-md px-1.5 py-0.5 text-xs font-semibold"
      :class="[TONES[ev.kind], large ? '' : 'hidden sm:block']"
    >
      {{ chipLabel(ev) }}
    </span>
    <span v-if="hidden > 0" class="text-xs text-fg-muted" :class="large ? '' : 'hidden sm:block'">+{{ hidden }}</span>
  </component>
</template>

<script setup lang="ts">
import type { CalendarDay, CalendarEvent, CalendarEventKind } from "~/composables/useGuideCalendar";
import { fromIso } from "~/composables/useGuideCalendar";

const props = defineProps<{
  day: CalendarDay;
  today: string;
  inMonth: boolean;
  busy?: boolean;
  offLabel: string;
  /** Day view: a tall card that lists every event. */
  large?: boolean;
}>();

defineEmits<{ toggle: [day: CalendarDay] }>();

const { t, locale } = useI18n();

const TONES: Record<CalendarEventKind, string> = {
  own: "bg-success/10 text-success-deep",
  company: "bg-info/10 text-info-deep",
  offer: "bg-plum/10 text-plum-deep",
  pending: "bg-accent/10 text-accent-deep",
};

const DOTS: Record<CalendarEventKind, string> = {
  own: "bg-success",
  company: "bg-info",
  offer: "bg-plum",
  pending: "bg-accent",
};

const isToday = computed(() => props.day.date === props.today);
const number = computed(() => Number(props.day.date.slice(8)));

/**
 * Today and later days toggle availability. A day already holding a tour or
 * assignment stays read-only, so a booked day can't be closed by mistake.
 */
const editable = computed(
  () =>
    props.inMonth &&
    props.day.date >= props.today &&
    !props.day.events.some((e) => e.kind === "own" || e.kind === "company")
);

const shown = computed(() => (props.large ? props.day.events : props.day.events.slice(0, 2)));
const hidden = computed(() => props.day.events.length - shown.value.length);

// Offers and pending replies show their state, as in the design; tours show the city.
function chipLabel(ev: CalendarEvent) {
  if (ev.kind === "offer" || ev.kind === "pending") return t(`guide.calendar.chip.${ev.kind}`);
  return ev.title || t(`guide.calendar.legend.${ev.kind}`);
}

const fullDate = computed(() =>
  formatDisplayDate(fromIso(props.day.date), locale.value, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    numberingSystem: "latn",
  })
);
const hint = computed(() => t(props.day.available ? "guide.calendar.tap_close" : "guide.calendar.tap_open"));
const ariaLabel = computed(() => `${fullDate.value} — ${hint.value}`);
</script>
