<template>
  <div class="flex flex-col gap-5">
    <!-- Name + phone. Name leads on the start edge (right in RTL). -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <RequestField
        v-model="form.name"
        :label="t('request.fields.name')"
        :placeholder="t('request.fields.name_placeholder')"
      />
      <RequestField
        v-model="form.phone"
        :label="t('request.fields.phone')"
        type="tel"
        inputmode="tel"
        :placeholder="t('request.fields.phone_placeholder')"
      />
    </div>

    <!-- Preferred contact channel: label leads, then the chips. -->
    <div class="flex flex-wrap items-center gap-3">
      <span class="text-sm font-semibold text-fg">{{ t("request.fields.contact_label") }}</span>
      <PlanChip
        v-for="opt in contactOptions"
        :key="opt.value"
        :label="opt.label"
        :selected="form.contact.includes(String(opt.value))"
        @click="toggle('contact', String(opt.value))"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { form, contactOptions, toggle } = useTripRequest();
</script>
