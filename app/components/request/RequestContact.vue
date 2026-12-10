<template>
  <div class="flex flex-col gap-5">
    <!-- Name + phone. Name leads on the start edge (right in RTL). -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <RequestField
        v-model="form.name"
        field="name"
        autocomplete="name"
        :label="t('request.fields.name')"
        :placeholder="t('request.fields.name_placeholder')"
        :error="errors.name"
        @blur="onBlur('name')"
      />
      <RequestField
        v-model="form.phone"
        field="phone"
        autocomplete="tel"
        :label="t('request.fields.phone')"
        type="tel"
        inputmode="tel"
        :placeholder="t('request.fields.phone_placeholder')"
        :error="errors.phone"
        @blur="onBlur('phone')"
      />
    </div>

    <!-- Preferred contact channel: label leads, then the chips. -->
    <!-- One channel (the API keeps a single contact method); optional. -->
    <div class="flex flex-wrap items-center gap-3" data-field="contact">
      <span class="text-sm font-semibold text-fg">{{ t("request.fields.contact_label") }}</span>
      <PlanChip
        v-for="opt in contactOptions"
        :key="opt.value"
        :label="opt.label"
        :selected="form.contact === String(opt.value)"
        @click="pickContact(String(opt.value))"
      />
    </div>
    <p v-if="errors.contact" class="-mt-3 text-xs text-danger-deep">{{ errors.contact }}</p>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { form, errors, status, contactOptions, pickContact, validateField } = useTripRequest();

// Check a contact field when leaving it, once it has a value (no nagging on
// tab-through) or after a submit attempt.
function onBlur(field: "name" | "phone") {
  if (form.value[field].trim() || status.value.attempted) validateField(field);
}
</script>
