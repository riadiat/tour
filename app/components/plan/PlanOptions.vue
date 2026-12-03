<template>
  <!-- Four selects. One column on mobile, two on small, four from lg — they
       flow naturally so "duration" leads on the start edge (right in RTL). -->
  <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <PlanSelectField
      v-model="form.duration"
      :label="t('plan.fields.duration')"
      :icon="mdiClockOutline"
      :options="durations"
    />
    <PlanSelectField
      v-model="form.people"
      :label="t('plan.fields.people')"
      :icon="mdiAccountOutline"
      :options="people"
    />
    <PlanSelectField
      v-model="form.date"
      :label="t('plan.fields.date')"
      :icon="mdiCalendarBlankOutline"
      :options="dates"
    />
    <PlanSelectField
      v-model="form.destination"
      :label="t('plan.fields.destination')"
      :icon="mdiMapMarkerOutline"
      :options="destinations"
    />
  </section>
</template>

<script setup lang="ts">
import {
  mdiClockOutline,
  mdiAccountOutline,
  mdiCalendarBlankOutline,
  mdiMapMarkerOutline,
} from "@mdi/js";

const { t } = useI18n();
const { form, durations, people, dates, destinations } = usePlanner();
</script>
