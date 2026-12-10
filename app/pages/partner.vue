<template>
  <div class="bg-surface">
    <!-- Hero — brand deep-teal band, content flows naturally from the start (right in RTL) -->
    <section
      class="relative isolate overflow-hidden bg-primary-darkest text-white"
      aria-labelledby="partner-hero-title"
    >
      <div
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_120%_at_85%_0%,rgba(255,255,255,0.1),transparent_60%)]"
        aria-hidden="true"
      />

      <div
        class="mx-auto flex w-full max-w-container flex-col items-start gap-6 px-4 py-16 md:px-8 md:py-24 lg:px-12"
      >
        <span
          class="inline-flex items-center rounded-full bg-accent px-3.5 py-1.5 text-sm font-extrabold text-white"
        >
          {{ t("partner.hero.badge") }}
        </span>

        <h1
          id="partner-hero-title"
          class="max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl md:leading-[1.2]"
        >
          {{ t("partner.hero.title_1") }}<br />{{ t("partner.hero.title_2") }}
        </h1>

        <p class="max-w-3xl text-base leading-8 text-white/80 md:text-xl">
          {{ t("partner.hero.subtitle") }}
        </p>

        <div class="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href="#partner-form"
            class="inline-flex items-center justify-center gap-2 rounded-control bg-primary-fill px-7 py-3.5 text-lead font-extrabold text-white transition hover:opacity-90"
          >
            <AppIcon :path="mdiArrowLeft" :size="20" class="ltr:rotate-180" />
            {{ t("partner.hero.cta_primary") }}
          </a>
          <NuxtLink
            :to="localePath('/contact')"
            class="inline-flex items-center justify-center rounded-control border border-white/80 px-7 py-3.5 text-lead font-extrabold text-white transition hover:bg-white/10"
          >
            {{ t("partner.hero.cta_secondary") }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Who can be a partner — 9 type cards -->
    <section class="bg-surface" aria-labelledby="partner-who-title">
      <div class="mx-auto w-full max-w-container px-4 py-14 md:px-8 md:py-20 lg:px-12">
        <div class="max-w-2xl">
          <h2 id="partner-who-title" class="text-2xl font-extrabold text-fg md:text-4xl">
            {{ t("partner.who.title") }}
          </h2>
          <p class="mt-4 text-base leading-8 text-fg-muted md:text-lg">
            {{ t("partner.who.subtitle") }}
          </p>
        </div>

        <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="card in whoCards"
            :key="card.key"
            class="flex flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
          >
            <span
              class="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-primary/10 text-primary-deep"
            >
              <AppIcon :path="card.icon" :size="26" />
            </span>
            <div>
              <h3 class="text-lg font-bold text-fg">
                {{ t(`partner.who.items.${card.key}.title`) }}
              </h3>
              <p class="mt-2 text-sm leading-7 text-fg-muted">
                {{ t(`partner.who.items.${card.key}.desc`) }}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- What you gain — 4 benefits on a muted band -->
    <section class="bg-surface-muted" aria-labelledby="partner-benefits-title">
      <div class="mx-auto w-full max-w-container px-4 py-14 md:px-8 md:py-20 lg:px-12">
        <h2
          id="partner-benefits-title"
          class="text-2xl font-extrabold text-fg md:text-4xl"
        >
          {{ t("partner.benefits.title") }}
        </h2>

        <div class="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="key in benefitKeys" :key="key" class="flex flex-col gap-3">
            <span class="h-1 w-8 rounded-full bg-accent" aria-hidden="true" />
            <h3 class="text-lg font-bold text-fg">
              {{ t(`partner.benefits.items.${key}.title`) }}
            </h3>
            <p class="text-sm leading-7 text-fg-muted">
              {{ t(`partner.benefits.items.${key}.desc`) }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- How to start — 4 numbered steps -->
    <section class="bg-surface" aria-labelledby="partner-steps-title">
      <div class="mx-auto w-full max-w-container px-4 py-14 md:px-8 md:py-20 lg:px-12">
        <h2 id="partner-steps-title" class="text-2xl font-extrabold text-fg md:text-4xl">
          {{ t("partner.steps.title") }}
        </h2>

        <ol class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <li
            v-for="(key, i) in stepKeys"
            :key="key"
            class="flex flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-card"
          >
            <span
              class="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-lg font-extrabold text-primary-deep"
            >
              {{ i + 1 }}
            </span>
            <div>
              <h3 class="text-lg font-bold text-fg">
                {{ t(`partner.steps.items.${key}.title`) }}
              </h3>
              <p class="mt-2 text-sm leading-7 text-fg-muted">
                {{ t(`partner.steps.items.${key}.desc`) }}
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- Partnership request form -->
    <section id="partner-form" class="scroll-mt-24 bg-surface-muted" aria-labelledby="partner-form-title">
      <div class="mx-auto w-full max-w-container px-4 py-14 md:px-8 md:py-20 lg:px-12">
        <div
          class="mx-auto w-full max-w-[880px] rounded-card border border-border bg-surface p-6 shadow-card md:p-10"
        >
          <!-- Success state -->
          <div
            v-if="submitted"
            class="flex flex-col items-center gap-4 py-8 text-center"
            role="status"
          >
            <AppIcon :path="mdiCheckCircle" :size="52" class="text-primary-deep" />
            <h2 class="text-xl font-bold text-fg">{{ t("partner.form.success_title") }}</h2>
            <p class="max-w-sm text-fg-muted">{{ t("partner.form.success_body") }}</p>
            <button
              type="button"
              class="rounded-control bg-primary-fill px-6 py-2.5 font-bold text-white transition hover:opacity-90"
              @click="reset"
            >
              {{ t("partner.form.success_again") }}
            </button>
          </div>

          <!-- Form -->
          <template v-else>
            <div class="text-center">
              <h2 id="partner-form-title" class="text-2xl font-extrabold text-fg md:text-3xl">
                {{ t("partner.form.title") }}
              </h2>
              <p class="mt-3 text-fg-muted">{{ t("partner.form.subtitle") }}</p>
            </div>

            <form class="mt-8 flex flex-col gap-5" novalidate @submit="onSubmit">
              <div class="grid gap-5 md:grid-cols-2">
                <AppSelect
                  name="type"
                  :items="typeOptions"
                  item-title="label"
                  item-value="value"
                  :label="t('partner.form.type_label')"
                  :placeholder="t('partner.form.type_placeholder')"
                />
                <AppTextField
                  name="company"
                  :label="t('partner.form.company_label')"
                  :placeholder="t('partner.form.company_placeholder')"
                />
              </div>

              <AppSelect
                name="city"
                :items="cityOptions"
                item-title="label"
                item-value="value"
                :label="t('partner.form.city_label')"
                :placeholder="t('partner.form.city_placeholder')"
              />

              <div class="grid gap-5 md:grid-cols-2">
                <AppTextField
                  name="phone"
                  type="tel"
                  :label="t('partner.form.phone_label')"
                  :placeholder="t('partner.form.phone_placeholder')"
                  autocomplete="tel"
                  inputmode="tel"
                  dir="ltr"
                />
                <AppTextField
                  name="manager"
                  :label="t('partner.form.manager_label')"
                  :placeholder="t('partner.form.manager_placeholder')"
                  autocomplete="name"
                />
              </div>

              <div class="grid gap-5 md:grid-cols-2">
                <AppTextField
                  name="website"
                  type="url"
                  :label="t('partner.form.website_label')"
                  :placeholder="t('partner.form.website_placeholder')"
                  autocomplete="url"
                  dir="ltr"
                />
                <AppTextField
                  name="email"
                  type="email"
                  :label="t('partner.form.email_label')"
                  :placeholder="t('partner.form.email_placeholder')"
                  autocomplete="email"
                  dir="ltr"
                />
              </div>

              <AppTextArea
                name="about"
                :label="t('partner.form.about_label')"
                :placeholder="t('partner.form.about_placeholder')"
                :rows="4"
              />

              <div>
                <CheckoutCheckbox v-model="agree">
                  {{ t("partner.form.agree") }}
                </CheckoutCheckbox>
                <p v-if="agreeError" class="mt-1.5 text-xs text-danger-deep">{{ agreeError }}</p>
              </div>

              <button
                type="submit"
                class="inline-flex h-[54px] w-full items-center justify-center rounded-control bg-primary-fill px-9 text-lead font-extrabold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                :disabled="loading"
                :aria-busy="loading"
              >
                <span
                  v-if="loading"
                  class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                <span v-else>{{ t("partner.form.submit") }}</span>
              </button>

              <p v-if="serverError" class="text-sm text-danger-deep" role="alert">{{ serverError }}</p>
            </form>
          </template>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useForm, useField } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as z from "zod";
import {
  mdiArrowLeft,
  mdiCheckCircle,
  mdiBedOutline,
  mdiCarOutline,
  mdiAirplane,
  mdiBagSuitcaseOutline,
  mdiTent,
  mdiCaravan,
  mdiGiftOutline,
  mdiShieldCheckOutline,
  mdiSilverwareForkKnife,
} from "@mdi/js";
import type { PartnerPayload } from "~/types";
import { parseAuthError, rateLimitMessage } from "~/composables/useAuthApi";

const { t } = useI18n();
const localePath = useLocalePath();
const { loading, submit, typeOptions, cityOptions } = usePartner();

// Partnership types — order follows natural RTL reading (right → left, top → bottom).
const whoCards = [
  { key: "hotels", icon: mdiBedOutline },
  { key: "transport", icon: mdiCarOutline },
  { key: "flights", icon: mdiAirplane },
  { key: "agencies", icon: mdiBagSuitcaseOutline },
  { key: "gear", icon: mdiTent },
  { key: "caravans", icon: mdiCaravan },
  { key: "gifts", icon: mdiGiftOutline },
  { key: "services", icon: mdiShieldCheckOutline },
  { key: "food", icon: mdiSilverwareForkKnife },
] as const;

const benefitKeys = ["audience", "commission", "payments", "visibility"] as const;
const stepKeys = ["register", "services", "review", "receive"] as const;

const submitted = ref(false);
const serverError = ref("");

const PHONE_CODE = "966";
/** "+966 50 123 4567", "0501234567", "00966501234567" → "501234567". */
function nationalPhone(raw: string) {
  return raw.replace(/\D/g, "").replace(/^(00)?966/, "").replace(/^0+/, "");
}

// Every field starts as "" (see initialValues), so an empty required field
// fails the `min` rule with our message instead of zod's raw type error.
const schema = computed(() => {
  const required = (key: string, min = 1) => z.string().trim().min(min, t(`partner.form.errors.${key}`));
  return toTypedSchema(
    z.object({
      type: required("type"),
      company: required("company", 2),
      city: required("city"),
      phone: z
        .string()
        .refine((v) => /^\d{7,12}$/.test(nationalPhone(v)), t("partner.form.errors.phone")),
      manager: required("manager", 2),
      website: z
        .string()
        .trim()
        .pipe(z.union([z.literal(""), z.url({ protocol: /^https?$/, error: t("partner.form.errors.website") })])),
      email: z.string().trim().pipe(z.email(t("partner.form.errors.email"))),
      about: z.string().trim().max(2000, t("partner.form.errors.about")),
      agree: z.boolean().refine((v) => v === true, t("partner.form.errors.agree")),
    })
  );
});

const emptyForm = {
  type: "",
  company: "",
  city: "",
  phone: "",
  manager: "",
  website: "",
  email: "",
  about: "",
  agree: false,
};

const { handleSubmit, resetForm, setErrors } = useForm({
  validationSchema: schema,
  initialValues: emptyForm,
});

// `agree` is driven by CheckoutCheckbox (v-model) but validated through the form.
const { value: agree, errorMessage: agreeError } = useField<boolean>("agree");

/** API field (Laravel `errors` key) → form field. */
const apiToForm: Record<string, keyof typeof emptyForm> = {
  name: "manager",
  company_name: "company",
  email: "email",
  phone_code: "phone",
  phone: "phone",
  partner_type: "type",
  city_id: "city",
  website: "website",
  message: "about",
};

const onSubmit = handleSubmit(async (values) => {
  serverError.value = "";
  const payload: PartnerPayload = {
    name: values.manager,
    company_name: values.company,
    email: values.email,
    phone_code: PHONE_CODE,
    phone: nationalPhone(values.phone),
    partner_type: values.type,
    city_id: values.city ? Number(values.city) : undefined,
    website: values.website || undefined,
    message: values.about || undefined,
  };
  try {
    await submit(payload);
    submitted.value = true;
    if (import.meta.client) document.getElementById("partner-form")?.scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    const { status, message, fields } = parseAuthError(err);
    if (status === 422 && Object.keys(fields).length) {
      // Show each backend message under its field; anything we can't place
      // (an unknown key) is shown above the submit button instead.
      const mapped: Partial<Record<keyof typeof emptyForm, string>> = {};
      const unplaced: string[] = [];
      for (const [key, msg] of Object.entries(fields)) {
        const field = apiToForm[key];
        if (field) mapped[field] ??= msg;
        else unplaced.push(msg);
      }
      setErrors(mapped);
      serverError.value = unplaced.join(" ");
    } else if (status === 422 || status === 429) {
      serverError.value = rateLimitMessage(err, t) ?? message ?? t("partner.form.server_error");
    } else {
      serverError.value = t("partner.form.server_error");
    }
  }
});

function reset() {
  resetForm({ values: emptyForm });
  submitted.value = false;
  serverError.value = "";
}

usePageSeo({
  title: () => t("partner.seo_title"),
  description: () => t("partner.seo_description"),
});
</script>
