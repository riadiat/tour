<template>
  <form :id="formId" class="flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
    <CompanyExperienceBasics :options="options" />
    <CompanyExperienceHost :options="options" />
    <CompanyExperienceSchedule :options="options" />
    <CompanyExperienceIncludes :options="options" />
    <CompanyExperienceLinks :options="options" />
    <CompanyListingMedia :index="6" />
  </form>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as z from "zod";
import {
  MAX_EXPERIENCE_DOMAINS,
  type ExperienceFormValues,
  type ListingOptions,
} from "~/composables/useCompanyListing";

// "Add experience" form: owns validation; sections only render fields.
const props = defineProps<{ formId: string; options: ListingOptions; defaults: ExperienceFormValues }>();
const emit = defineEmits<{ submit: [values: ExperienceFormValues] }>();

const { t } = useI18n();
const required = () => z.string().min(1, t("company.common.required"));
const list = () => z.array(z.string());

const schema = computed(() =>
  toTypedSchema(
    z.object({
      name: z.string().min(3, t("company.common.required")),
      summary: required(),
      type: required(),
      domains: list().min(1, t("company.listing.errors.pick_one")).max(MAX_EXPERIENCE_DOMAINS),
      language: required(),
      city: required(),
      duration: required(),
      location: required(),
      presenter: required(),
      hostRole: z.string(),
      hostName: required(),
      hostBio: z.string(),
      age: z.string(),
      groupSize: z.string(),
      price: z.coerce.number().positive(t("company.offer.errors.price")),
      schedules: list().min(1, t("company.listing.errors.pick_one")),
      cancellation: required(),
      includes: list(),
      excludes: list(),
      linkedTours: list(),
      featured: list(),
    })
  )
);

const { handleSubmit } = useForm({ validationSchema: schema, initialValues: props.defaults });
const onSubmit = handleSubmit((v) => emit("submit", v as ExperienceFormValues));
</script>
