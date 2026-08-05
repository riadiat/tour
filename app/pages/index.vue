<template>
  <div>
    <!-- Hero -->
    <HomeHero />

    <!-- Intro / about -->
    <HomeIntro />

    <!-- Selected tours carousel -->
    <HomeTours />

    <!-- Top tour guides -->
    <HomeGuides />

    <!-- Top exhibitions -->
    <HomeExhibitions />

    <!-- Hosting & accommodation places -->
    <HomePlaces />

    <!-- Experiences around the world -->
    <HomeExperiences />

    <!-- Join us / register CTAs -->
    <HomeJoin />

    <!-- Download the app -->
    <!-- <HomeDownloadBanner /> -->

    <!-- Testimonials carousel -->
    <HomeTestimonials />

    <!-- Frequently asked questions -->
    <HomeFaq />
  </div>
</template>

<script setup lang="ts">
import { toTypedSchema } from "@vee-validate/zod";
import { useForm } from "vee-validate";
import * as z from "zod";

const { t, locale } = useI18n();

const swatches = [
  { label: "primary", class: "bg-primary" },
  { label: "primary-deep", class: "bg-primary-deep" },
  { label: "accent", class: "bg-accent" },
  { label: "success", class: "bg-success" },
  { label: "warning", class: "bg-warning" },
  { label: "danger", class: "bg-danger" },
];

const destinations = computed(() =>
  locale.value === "ar"
    ? ["الشواطئ", "الجبال", "المدن", "الصحراء"]
    : ["Beaches", "Mountains", "Cities", "Deserts"]
);

const plans = computed(() => [
  { title: locale.value === "ar" ? "رحلة يوم" : "Day trip", value: "day" },
  { title: locale.value === "ar" ? "عدة أيام" : "Multi-day", value: "multi" },
  { title: locale.value === "ar" ? "خاصة" : "Private", value: "private" },
]);

// Validation messages follow the active locale; making the schema a computed
// keeps the errors localized when the user switches language.
const schema = computed(() => {
  const ar = locale.value === "ar";
  return toTypedSchema(
    z.object({
      name: z.string().min(2, ar ? "الاسم قصير جدًا" : "Name is too short"),
      email: z
        .string()
        .regex(/.+@.+\..+/, ar ? "بريد غير صالح" : "Invalid email"),
      password: z
        .string()
        .min(6, ar ? "6 أحرف على الأقل" : "At least 6 characters"),
      country: z.string().min(1, ar ? "اختر وجهة" : "Select a destination"),
      plan: z.string().min(1, ar ? "اختر نوع الجولة" : "Select a tour type"),
      message: z
        .string()
        .min(10, ar ? "10 أحرف على الأقل" : "At least 10 characters"),
    })
  );
});

const newsletter = ref(false);
const submitted = ref(false);

const { handleSubmit } = useForm({ validationSchema: schema });

const onSubmit = handleSubmit((values) => {
  submitted.value = true;
  // Replace with a real API call, e.g. `await useApi()('leads', { method: 'POST', body: { ...values, newsletter } })`
  console.log("submit", { ...values, newsletter: newsletter.value });
});
</script>
