<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader
      :title="t(`company.listing.${kind}.title`)"
      :breadcrumb="[{ label: t('company.nav.tours'), to: to('/tours') }, { label: t('company.listing.crumb') }]"
    >
      <template v-if="available" #actions>
        <CompanyButton type="submit" :form="FORM_ID">{{ t("company.listing.submit") }}</CompanyButton>
        <CompanyButton variant="outline">{{ t("company.listing.preview") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <!-- Saving a listing isn't wired (onSubmit was a no-op and the form was
         pre-filled with sample content), so the form isn't offered yet.
         Wiring: POST network/tour-operator (multipart) for tours; experiences
         have no endpoint (BACKEND_REQUESTS.md #2). -->
    <CompanyComingSoon v-if="!available" section />

    <template v-else>
    <CompanyListingStepTabs :key="kind" :steps="steps[kind]" :label="t('company.listing.steps_label')" />

    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]">
      <div class="flex min-w-0 flex-col gap-5">
        <CompanyListingTypePicker v-model="kind" />
        <!-- Each kind owns its own form + schema; :key resets state on switch. -->
        <CompanyTourForm
          v-if="kind === 'tour'"
          key="tour"
          :form-id="FORM_ID"
          :options="options"
          :program="program"
          :defaults="tourDefaults"
          @submit="onSubmit"
        />
        <CompanyExperienceForm
          v-else
          key="experience"
          :form-id="FORM_ID"
          :options="options"
          :defaults="experienceDefaults"
          @submit="onSubmit"
        />
      </div>

      <aside class="lg:sticky lg:top-[124px]">
        <CompanyListingReadiness :items="readiness(kind)" :kind-label="t(`company.listing.kinds.${kind}.title`)" />
      </aside>
    </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ListingKind } from "~/types/company";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const FORM_ID = "listing-form";
/** Flip once onSubmit posts to the API and the form starts empty. */
const available = false;

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const { to } = useCompanyDashboard();
const { options, program, tourDefaults, experienceDefaults, steps, readiness } = useCompanyListing();

// `?type=experience` deep-links straight to the experience form.
const kind = computed<ListingKind>({
  get: () => (route.query.type === "experience" ? "experience" : "tour"),
  set: (type) => router.replace({ query: { ...route.query, type } }),
});

async function onSubmit() {
  // TODO(api): POST the listing for review; demo returns to the tours section.
  await navigateTo(to("/tours"));
}

useSeoMeta({ title: () => t(`company.listing.${kind.value}.title`) });
</script>
