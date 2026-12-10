<template>
  <CompanySectionCard
    id="services"
    :index="4"
    :title="t('company.listing.tour.steps.services')"
    :subtitle="t('company.listing.tour.services_hint')"
    class="scroll-mt-28"
  >
    <div class="flex flex-col gap-6">
      <!-- Accommodation -->
      <div class="flex flex-col gap-3">
        <CompanySubheading :icon="mdiBedOutline" :title="t('company.listing.tour.stay')" :action="t('company.listing.tour.find_stay')" />
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AppTextField name="hotel" :label="t('company.listing.tour.fields.hotel')" />
          <AppSelect name="hotelStars" :items="options.hotelStars" item-title="title" item-value="value" :label="t('company.listing.tour.fields.stars')" />
          <AppTextField name="nights" type="number" :label="t('company.listing.tour.fields.nights')" />
          <AppTextField name="roomType" :label="t('company.listing.tour.fields.room_type')" />
        </div>
      </div>

      <!-- Transport -->
      <div class="flex flex-col gap-3">
        <CompanySubheading :icon="mdiBusSide" :title="t('company.listing.tour.transport')" :action="t('company.listing.tour.find_transport')" />
        <CompanyChipField name="transport" variant="solid" :options="options.transport" />
        <AppTextField name="pickup" :label="t('company.listing.tour.fields.pickup')" />
      </div>

      <!-- Meals -->
      <div class="flex flex-col gap-3">
        <CompanySubheading :icon="mdiSilverwareForkKnife" :title="t('company.listing.tour.meals')" :action="t('company.listing.tour.find_chef')" />
        <CompanyChipField name="meals" multiple variant="solid" :options="options.meals" />
      </div>

      <!-- Platform services -->
      <div class="flex flex-col gap-3">
        <CompanySubheading :icon="mdiStarFourPointsOutline" :title="t('company.listing.tour.platform_services')" />
        <div class="flex flex-wrap gap-2">
          <span
            v-for="opt in selectedServices"
            :key="opt.value"
            class="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/5 py-1.5 pe-2 ps-3.5 text-meta text-fg"
          >
            {{ opt.label }}
            <button
              type="button"
              class="grid size-5 place-items-center rounded-full text-fg-muted hover:bg-danger/10 hover:text-danger-deep"
              :aria-label="t('company.common.remove')"
              @click="removeService(opt.value)"
            >
              <AppIcon :path="mdiClose" :size="13" />
            </button>
          </span>
          <button type="button" class="rounded-full border border-border px-3.5 py-1.5 text-meta text-fg hover:border-primary">
            + {{ t("company.listing.tour.add_service") }}
          </button>
        </div>
      </div>

      <CompanyNotice tone="info">{{ t("company.listing.tour.services_note") }}</CompanyNotice>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import { mdiBedOutline, mdiBusSide, mdiSilverwareForkKnife, mdiStarFourPointsOutline, mdiClose } from "@mdi/js";
import { useField } from "vee-validate";
import type { ListingOptions } from "~/composables/useCompanyListing";

// Stay, transport, meals and partner add-ons bundled into the tour price.
const props = defineProps<{ options: ListingOptions }>();
const { t } = useI18n();

const { value: services } = useField<string[]>("services");
const selectedServices = computed(() =>
  props.options.platformServices.filter((o) => (services.value ?? []).includes(o.value))
);
const removeService = (v: string) => (services.value = (services.value ?? []).filter((x) => x !== v));
</script>
