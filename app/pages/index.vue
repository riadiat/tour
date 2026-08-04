<template>
  <div>
    <!-- Hero -->
    <section class="border-b border-border bg-gradient-to-b from-primary/10 to-bg">
      <div class="mx-auto max-w-container px-4 py-20 text-center md:px-8 md:py-28">
        <span
          class="mb-4 inline-block rounded-full bg-primary/15 px-4 py-1 text-sm font-medium text-primary-deep"
        >
          {{ t("brand") }}
        </span>
        <h1 class="mx-auto max-w-2xl text-4xl font-extrabold text-fg md:text-5xl">
          {{
            locale === "ar"
              ? "اكتشف وجهتك القادمة"
              : "Discover your next destination"
          }}
        </h1>
        <p class="mx-auto mt-4 max-w-xl text-fg-muted">
          {{
            locale === "ar"
              ? "قالب بداية بواجهة عربية/إنجليزية، وضع فاتح وداكن، ومكوّنات إدخال جاهزة."
              : "A starter with Arabic/English UI, light & dark mode, and ready-made input components."
          }}
        </p>
        <div class="mt-8 flex justify-center gap-3">
          <NuxtLink
            :to="localePath('/tours')"
            class="rounded-control bg-primary px-6 py-3 font-medium text-white transition hover:bg-primary-deep"
          >
            {{ t("nav.tours") }}
          </NuxtLink>
          <button
            type="button"
            class="rounded-control border border-border px-6 py-3 font-medium text-fg transition hover:bg-surface-muted"
            @click="switchLocale"
          >
            {{ locale === "ar" ? "English" : "العربية" }}
          </button>
        </div>
      </div>
    </section>

    <!-- Color swatches -->
    <section class="mx-auto max-w-container px-4 py-14 md:px-8">
      <h2 class="mb-6 text-2xl font-bold text-fg">
        {{ locale === "ar" ? "لوحة الألوان" : "Palette" }}
      </h2>
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        <div v-for="s in swatches" :key="s.label" class="overflow-hidden rounded-card border border-border">
          <div class="h-20" :class="s.class" />
          <div class="bg-surface p-3 text-sm text-fg-muted">{{ s.label }}</div>
        </div>
      </div>
    </section>

    <!-- Input showcase -->
    <section class="mx-auto max-w-container px-4 pb-20 md:px-8">
      <h2 class="mb-6 text-2xl font-bold text-fg">
        {{ locale === "ar" ? "مكوّنات الإدخال" : "Input components" }}
      </h2>

      <form
        class="grid max-w-2xl gap-5 rounded-card border border-border bg-surface p-6 shadow-card"
        @submit="onSubmit"
      >
        <AppTextField
          name="name"
          :label="locale === 'ar' ? 'الاسم' : 'Name'"
          :icon="mdiAccountOutline"
          :placeholder="locale === 'ar' ? 'أدخل اسمك' : 'Your name'"
        />
        <AppTextField
          name="email"
          type="email"
          :label="locale === 'ar' ? 'البريد الإلكتروني' : 'Email'"
          :icon="mdiEmailOutline"
          placeholder="name@example.com"
        />
        <AppPasswordField
          name="password"
          :label="locale === 'ar' ? 'كلمة المرور' : 'Password'"
          :icon="mdiLockOutline"
        />
        <AppSelect
          name="country"
          :label="locale === 'ar' ? 'الوجهة' : 'Destination'"
          :items="destinations"
          :placeholder="locale === 'ar' ? 'اختر وجهة' : 'Choose a destination'"
        />
        <AppRadioGroup
          name="plan"
          :label="locale === 'ar' ? 'نوع الجولة' : 'Tour type'"
          :items="plans"
        />
        <AppTextArea
          name="message"
          :label="locale === 'ar' ? 'ملاحظات' : 'Notes'"
          :placeholder="locale === 'ar' ? 'اكتب رسالتك...' : 'Write a message...'"
        />
        <AppToggle
          v-model="newsletter"
          :label="locale === 'ar' ? 'اشترك في النشرة البريدية' : 'Subscribe to newsletter'"
        />

        <div class="flex items-center gap-3">
          <button
            type="submit"
            class="rounded-control bg-primary px-6 py-2.5 font-medium text-white transition hover:bg-primary-deep"
          >
            {{ locale === "ar" ? "إرسال" : "Submit" }}
          </button>
          <p v-if="submitted" class="text-sm text-success">
            {{ locale === "ar" ? "تم الإرسال ✓" : "Submitted ✓" }}
          </p>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as z from "zod";
import {
  mdiAccountOutline,
  mdiEmailOutline,
  mdiLockOutline,
} from "@mdi/js";

const { t, locale } = useI18n();
const localePath = useLocalePath();
const switchLocalePath = useSwitchLocalePath();

function switchLocale() {
  navigateTo(switchLocalePath(locale.value === "ar" ? "en" : "ar"));
}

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
