<template>
  <AppDialog :open="open" :title="t('guide.calendar.close_dialog.title')" size="sm" @close="$emit('close')">
    <form :id="formId" class="flex flex-col gap-4" @submit.prevent="submit">
      <p class="text-sm text-fg-muted">{{ t("guide.calendar.close_dialog.body") }}</p>

      <div class="grid gap-4 sm:grid-cols-2">
        <label class="flex flex-col gap-1.5">
          <span class="text-sm font-semibold text-fg">{{ t("guide.calendar.close_dialog.from") }}</span>
          <input v-model="from" type="date" :min="today" required :class="inputClass" />
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="text-sm font-semibold text-fg">{{ t("guide.calendar.close_dialog.to") }}</span>
          <input v-model="to" type="date" :min="from || today" :class="inputClass" />
        </label>
      </div>

      <p v-if="message" class="text-sm text-danger-deep" role="alert">{{ message }}</p>
    </form>

    <template #footer>
      <CompanyButton type="submit" :form="formId" :disabled="busy || !from">
        {{ busy ? t("guide.calendar.close_dialog.saving") : t("guide.calendar.close_dialog.submit") }}
      </CompanyButton>
      <CompanyButton variant="outline" @click="$emit('close')">{{ t("guide.calendar.close_dialog.cancel") }}</CompanyButton>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
import { addDays } from "~/composables/useGuideCalendar";

const props = defineProps<{
  open: boolean;
  today: string;
  /** Closes the given dates; rejects with the API error. */
  save: (dates: string[]) => Promise<void>;
}>();

const emit = defineEmits<{ close: [] }>();

const { t } = useI18n();
const formId = useId();

const inputClass =
  "h-11 w-full rounded-tile border border-border bg-surface px-3.5 text-sm text-fg outline-none transition focus:border-primary focus:shadow-focus-teal";

const from = ref("");
const to = ref("");
const busy = ref(false);
const message = ref("");

watch(
  () => props.open,
  (open) => {
    if (!open) return;
    from.value = props.today;
    to.value = "";
    message.value = "";
  }
);

/** Longest range in one go — each day is its own PUT. */
const MAX_DAYS = 31;

async function submit() {
  if (!from.value || busy.value) return;
  const end = to.value && to.value > from.value ? to.value : from.value;
  const dates: string[] = [];
  for (let d = from.value; d <= end && dates.length < MAX_DAYS; d = addDays(d, 1)) dates.push(d);

  busy.value = true;
  message.value = "";
  try {
    await props.save(dates);
    emit("close");
  } catch (e) {
    const data = (e as { data?: { message?: string } })?.data;
    message.value = data?.message || t("guide.calendar.save_error");
  } finally {
    busy.value = false;
  }
}
</script>
