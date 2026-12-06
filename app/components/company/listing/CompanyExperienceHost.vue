<template>
  <CompanySectionCard id="host" :index="2" :title="t('company.listing.experience.steps.host')" class="scroll-mt-28">
    <div class="grid gap-4 sm:grid-cols-2">
      <div class="sm:col-span-2">
        <CompanyChipField name="presenter" :label="t('company.listing.experience.fields.presenter')" :options="options.presenters" />
      </div>
      <AppTextField name="hostRole" :label="t('company.listing.experience.fields.host_role')" />
      <AppTextField name="hostName" :label="t('company.listing.experience.fields.host_name')" />
      <div class="sm:col-span-2">
        <AppTextArea
          name="hostBio"
          :rows="2"
          :label="t('company.listing.experience.fields.host_bio')"
          :hint="t('company.listing.experience.host_hint')"
        />
      </div>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { ListingOptions } from "~/composables/useCompanyListing";

defineProps<{ options: ListingOptions }>();
const { t } = useI18n();
</script>
