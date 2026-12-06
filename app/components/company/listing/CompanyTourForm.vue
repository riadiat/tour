<template>
  <form :id="formId" class="flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
    <CompanyTourBasics :options="options" />
    <CompanyTourProgram :stops="program" />
    <CompanyTourSchedule />
    <CompanyTourServices :options="options" />
    <CompanyListingMedia :index="5" />
  </form>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as z from "zod";
import type { ListingOptions, TourFormValues } from "~/composables/useCompanyListing";
import type { ProgramStop } from "~/types/company";

// "Add tour" form: owns validation; sections only render fields.
// Submitted from the page header through the `form` attribute (`formId`).
const props = defineProps<{
  formId: string;
  options: ListingOptions;
  program: ProgramStop[];
  defaults: TourFormValues;
}>();
const emit = defineEmits<{ submit: [values: TourFormValues] }>();

const { t } = useI18n();
const required = () => z.string().min(1, t("company.common.required"));

const schema = computed(() =>
  toTypedSchema(
    z.object({
      name: z.string().min(3, t("company.common.required")),
      summary: required(),
      city: required(),
      duration: required(),
      attendance: required(),
      language: required(),
      types: z.array(z.string()).min(1, t("company.listing.errors.pick_one")),
      audience: z.array(z.string()),
      dates: z.array(z.object({ id: z.string(), date: z.string(), seats: z.number(), price: z.number() })),
      groupPrice: z.coerce.number().min(0),
      childPrice: z.coerce.number().min(0),
      hotel: z.string(),
      hotelStars: z.string(),
      nights: z.coerce.number().min(0),
      roomType: z.string(),
      transport: z.string(),
      pickup: z.string(),
      meals: z.array(z.string()),
      services: z.array(z.string()),
    })
  )
);

const { handleSubmit } = useForm({ validationSchema: schema, initialValues: props.defaults });
const onSubmit = handleSubmit((v) => emit("submit", v as TourFormValues));
</script>
