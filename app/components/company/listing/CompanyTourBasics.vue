<template>
  <CompanySectionCard id="basics" :index="1" :title="t('company.listing.tour.steps.basics')" class="scroll-mt-28">
    <div class="grid gap-4 sm:grid-cols-2">
      <div class="sm:col-span-2"><AppTextField name="name" :label="t('company.listing.tour.fields.name')" /></div>
      <div class="sm:col-span-2"><AppTextField name="summary" :label="t('company.listing.fields.summary')" /></div>
      <AppTextField name="city" :label="t('company.listing.fields.city')" />
      <AppTextField name="duration" :label="t('company.listing.fields.duration')" />
      <AppTextField name="attendance" :label="t('company.listing.tour.fields.attendance')" />
      <AppTextField name="language" :label="t('company.listing.tour.fields.language')" />
      <div class="sm:col-span-2">
        <CompanyChipField name="types" multiple :label="t('company.listing.tour.fields.types')" :options="options.tourTypes" />
      </div>
      <div class="sm:col-span-2">
        <CompanyChipField name="audience" multiple :label="t('company.listing.tour.fields.audience')" :options="options.audience" />
      </div>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { ListingOptions } from "~/composables/useCompanyListing";

defineProps<{ options: ListingOptions }>();
const { t } = useI18n();
</script>
