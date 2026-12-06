<template>
  <CompanySectionCard id="schedule" :index="3" :title="t('company.listing.experience.steps.schedule')" class="scroll-mt-28">
    <div class="grid gap-4 sm:grid-cols-3">
      <AppTextField name="age" :label="t('company.listing.experience.fields.age')" />
      <AppTextField name="groupSize" :label="t('company.listing.experience.fields.group_size')" />
      <AppTextField name="price" type="number" :label="t('company.listing.experience.fields.price')">
        <template #suffix><span class="text-sm">{{ t("tours.currency") }}</span></template>
      </AppTextField>
      <div class="sm:col-span-3">
        <CompanyChipField name="schedules" multiple :label="t('company.listing.experience.fields.schedules')" :options="options.schedules" />
      </div>
      <div class="sm:col-span-3">
        <CompanyChipField name="cancellation" :label="t('company.listing.experience.fields.cancellation')" :options="options.cancellation" />
      </div>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { ListingOptions } from "~/composables/useCompanyListing";

defineProps<{ options: ListingOptions }>();
const { t } = useI18n();
</script>
