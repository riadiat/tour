<template>
  <CompanySectionCard id="links" :index="5" :title="t('company.listing.experience.links_title')" class="scroll-mt-28">
    <div class="flex flex-col gap-5">
      <CompanyChipField
        name="linkedTours"
        multiple
        :label="t('company.listing.experience.fields.linked_tours')"
        :hint="t('company.listing.experience.linked_hint')"
        :options="options.linkedTours"
      >
        <template #append>
          <button type="button" class="rounded-full border border-border px-3.5 py-1.5 text-[13px] text-fg hover:border-primary">
            + {{ t("company.listing.experience.pick_tour") }}
          </button>
        </template>
      </CompanyChipField>
      <CompanyChipField
        name="featured"
        multiple
        :label="t('company.listing.experience.fields.featured')"
        :hint="t('company.listing.experience.featured_hint')"
        :options="options.featured"
      />
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { ListingOptions } from "~/composables/useCompanyListing";

defineProps<{ options: ListingOptions }>();
const { t } = useI18n();
</script>
