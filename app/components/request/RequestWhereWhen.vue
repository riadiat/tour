<template>
  <div class="flex flex-col gap-5">
    <!-- Destination + month. Destination leads on the start edge (right). -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <RequestField
        v-model="form.destination"
        :label="t('request.fields.destination')"
        :options="destinations"
      />
      <RequestField
        v-model="form.date"
        :label="t('request.fields.date')"
        :options="dates"
      />
    </div>

    <!-- Date flexibility: label leads, then the two mode chips. -->
    <div class="flex flex-wrap items-center gap-3">
      <span class="text-sm font-semibold text-fg">{{ t("request.fields.date_label") }}</span>
      <PlanChip
        v-for="mode in dateModes"
        :key="mode.value"
        :label="mode.label"
        :selected="form.dateMode === mode.value"
        @click="form.dateMode = String(mode.value)"
      />
    </div>

    <!-- Head-count + duration. Adults lead on the start edge (right). -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <RequestField
        v-model="form.adults"
        :label="t('request.fields.adults')"
        :options="adultOptions"
      />
      <RequestField
        v-model="form.children"
        :label="t('request.fields.children')"
        :options="childOptions"
      />
      <RequestField
        v-model="form.duration"
        :label="t('request.fields.duration')"
        :options="durations"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { form, destinations, dates, dateModes, adultOptions, childOptions, durations } =
  useTripRequest();
</script>
