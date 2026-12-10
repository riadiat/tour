<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader :title="t('guide.calendar.title')" :subtitle="subtitle">
      <template #actions>
        <CompanyButton variant="outline" @click="closeOpen = true">+ {{ t("guide.calendar.close_days") }}</CompanyButton>
        <!-- No sync endpoint yet: the button stays visible but disabled. -->
        <CompanyButton variant="outline" disabled :title="t('guide.calendar.soon')">
          {{ t("guide.calendar.sync") }}
        </CompanyButton>
      </template>
    </CompanyPageHeader>

    <p v-if="saveError" class="rounded-tile border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-deep" role="alert">
      {{ saveError }}
    </p>

    <!-- Calendar leads on the start (right) edge; the side column trails. -->
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_354px]">
      <div v-if="pending && !loaded" class="h-[644px] animate-pulse rounded-card bg-surface-muted" aria-busy="true" :aria-label="t('guide.loading')" />

      <div
        v-else-if="error && !loaded"
        class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
        role="alert"
      >
        <p class="text-lg text-fg-muted">{{ t("guide.calendar.load_error") }}</p>
        <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
      </div>

      <GuideCalendarCard
        v-else
        v-model:view="view"
        :focus="focus"
        :month="month"
        :today="today"
        :day-of="dayOf"
        :saving="saving"
        :off-label="offLabel"
        @step="step"
        @toggle="toggle"
      />

      <div class="flex flex-col gap-5">
        <GuideCalendarSoonCard :title="t('guide.calendar.weekly.title')" :body="t('guide.calendar.weekly.body')" />
        <GuideCalendarSoonCard :title="t('guide.calendar.prefs.title')" :body="t('guide.calendar.prefs.body')" />
        <GuideClosedDays :days="closedDays" :today="today" :saving="saving" @add="closeOpen = true" @remove="reopen" />
      </div>
    </div>

    <GuideCloseDaysDialog :open="closeOpen" :today="today" :save="closeDates" @close="closeOpen = false" />
  </div>
</template>

<script setup lang="ts">
import type { CalendarDay, CalendarView } from "~/composables/useGuideCalendar";
import { addDays, addMonths, todayIso } from "~/composables/useGuideCalendar";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const { dashboard } = useGuideDashboard();
const { focus, month, dayOf, closedDays, saving, setAvailability, loaded, pending, error, refresh } = useGuideCalendar();

const today = todayIso();
const view = ref<CalendarView>("month");
const closeOpen = ref(false);
const saveError = ref("");

// The design copy is gendered ("تكونين فيها متاحة" / "غير متاحة").
const female = computed(() => dashboard.value.user.female);
const subtitle = computed(() => t(female.value ? "guide.calendar.subtitle_f" : "guide.calendar.subtitle_m"));
const offLabel = computed(() => t(female.value ? "guide.calendar.off_f" : "guide.calendar.off_m"));

/** Arrows move by the unit of the current view. */
function step(dir: -1 | 1) {
  if (view.value === "month") focus.value = addMonths(focus.value, dir);
  else focus.value = addDays(focus.value, view.value === "week" ? 7 * dir : dir);
}

// Switching to "day" / "week" while on the current month opens on today
// rather than on the 1st that month navigation leaves behind.
watch(view, (v) => {
  if (v !== "month" && focus.value.startsWith(today.slice(0, 7))) focus.value = today;
});

async function run(dates: string[], available: boolean) {
  saveError.value = "";
  try {
    await setAvailability(dates, available);
  } catch (e) {
    saveError.value = (e as { data?: { message?: string } })?.data?.message || t("guide.calendar.save_error");
    throw e;
  }
}

const toggle = (day: CalendarDay) => run([day.date], !day.available).catch(() => {});
const reopen = (date: string) => run([date], true).catch(() => {});
const closeDates = (dates: string[]) => setAvailability(dates, false);

useSeoMeta({ title: () => t("guide.calendar.title") });
</script>
