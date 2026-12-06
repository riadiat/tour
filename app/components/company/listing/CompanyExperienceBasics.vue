<template>
  <CompanySectionCard id="basics" :index="1" :title="t('company.listing.experience.steps.basics')" class="scroll-mt-28">
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="sm:col-span-3"><AppTextField name="name" :label="t('company.listing.experience.fields.name')" /></div>
      <div class="sm:col-span-3"><AppTextField name="summary" :label="t('company.listing.fields.summary')" /></div>
      <div class="sm:col-span-3">
        <CompanyChipField
          name="type"
          :label="t('company.listing.experience.fields.type')"
          :hint="t('company.listing.experience.type_hint')"
          :options="options.experienceTypes"
        />
      </div>
      <div class="sm:col-span-3">
        <CompanyChipField
          name="domains"
          multiple
          :max="MAX_EXPERIENCE_DOMAINS"
          :label="t('company.listing.experience.fields.domains')"
          :hint="t('company.listing.experience.domains_hint', { max: MAX_EXPERIENCE_DOMAINS })"
          :options="options.domains"
        />
      </div>
      <AppTextField name="language" :label="t('company.listing.experience.fields.language')" />
      <AppTextField name="city" :label="t('company.listing.fields.city')" />
      <AppTextField name="duration" :label="t('company.listing.fields.duration')" />
      <div class="sm:col-span-3">
        <AppTextField name="location" :icon="mdiMapMarkerOutline" :label="t('company.listing.experience.fields.location')" />
      </div>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import { mdiMapMarkerOutline } from "@mdi/js";
import { MAX_EXPERIENCE_DOMAINS, type ListingOptions } from "~/composables/useCompanyListing";

defineProps<{ options: ListingOptions }>();
const { t } = useI18n();
</script>
