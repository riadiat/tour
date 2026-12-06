<template>
  <CompanySectionCard id="includes" :index="4" :title="t('company.listing.experience.steps.includes')" class="scroll-mt-28">
    <div class="grid gap-5 sm:grid-cols-2">
      <CompanyChipField name="includes" multiple :label="t('company.listing.experience.fields.includes')" :options="options.includes" />
      <CompanyChipField name="excludes" multiple :label="t('company.listing.experience.fields.excludes')" :options="options.excludes" />
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { ListingOptions } from "~/composables/useCompanyListing";

defineProps<{ options: ListingOptions }>();
const { t } = useI18n();
</script>
