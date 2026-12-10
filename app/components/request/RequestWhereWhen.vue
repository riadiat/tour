<template>
  <div class="flex flex-col gap-5">
    <!-- Destination + month. Destination leads on the start edge (right). -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <RequestField
        v-model="form.destination"
        field="destination"
        :label="t('request.fields.destination')"
        :options="destinations"
        :empty-label="t('request.fields.choose_destination')"
        required
        :error="errors.destination"
      />
      <!-- Flexible: a month. Specific: a from/to range, not in the past. -->
      <RequestField
        v-if="form.dateMode === 'flexible'"
        v-model="form.date"
        field="date"
        :label="t('request.fields.date')"
        :options="dates"
        :empty-label="t('request.fields.not_set')"
        :error="errors.date"
      />
      <div v-else class="grid grid-cols-2 gap-3">
        <RequestField
          v-model="form.dateFrom"
          field="dateFrom"
          type="date"
          :min="minDate()"
          :label="t('request.fields.date_from')"
          :error="errors.dateFrom"
        />
        <RequestField
          v-model="form.dateTo"
          field="dateTo"
          type="date"
          :min="form.dateFrom || minDate()"
          :label="t('request.fields.date_to')"
          :error="errors.dateTo"
        />
      </div>
    </div>

    <!-- Date flexibility: label leads, then the two mode chips. -->
    <div class="flex flex-wrap items-center gap-3">
      <span class="text-sm font-semibold text-fg">{{ t("request.fields.date_label") }}</span>
      <PlanChip
        v-for="mode in dateModes"
        :key="mode.value"
        :label="mode.label"
        :selected="form.dateMode === mode.value"
        @click="form.dateMode = mode.value === 'specific' ? 'specific' : 'flexible'"
      />
    </div>

    <!-- Head-count + duration. Adults lead on the start edge (right). -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <RequestField
        v-model="form.adults"
        field="adults"
        :label="t('request.fields.adults')"
        :options="adultOptions"
        :error="errors.adults"
      />
      <RequestField
        v-model="form.children"
        field="children"
        :label="t('request.fields.children')"
        :options="childOptions"
        :error="errors.children"
      />
      <RequestField
        v-model="form.duration"
        field="duration"
        :label="t('request.fields.duration')"
        :options="durations"
        :empty-label="t('request.fields.not_set')"
        :error="errors.duration"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { form, errors, destinations, dates, dateModes, minDate, adultOptions, childOptions, durations } =
  useTripRequest();

// Moving "من" past "إلى" would leave an inverted range: clear "إلى" so the
// guest picks it again (its picker now starts at the new "من").
watch(
  () => form.value.dateFrom,
  (from) => {
    if (from && form.value.dateTo && form.value.dateTo < from) form.value.dateTo = "";
  }
);
</script>
