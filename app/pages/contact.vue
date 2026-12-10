<template>
  <div class="bg-surface">
    <!-- Page header -->
    <div class="border-b border-border">
      <div class="mx-auto max-w-container px-4 py-16 md:px-8 lg:px-12">
        <div class="max-w-2xl">
          <span class="mb-3 inline-flex items-center gap-2 text-xs font-bold text-primary-deep">
            <span class="h-0.5 w-5 rounded bg-primary" />
            {{ t("contact.eyebrow") }}
          </span>
          <h1 class="text-3xl font-bold leading-tight text-fg md:text-4xl">
            {{ t("contact.heading") }}
          </h1>
          <p class="mt-4 text-lg text-fg-muted">{{ t("contact.subtext") }}</p>
        </div>
      </div>
    </div>

    <!-- Body: form + info -->
    <div class="mx-auto max-w-container px-4 py-14 md:px-8 lg:px-12">
      <div class="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <!-- Form panel -->
        <div class="rounded-card border border-border bg-surface p-6 md:p-10">
          <!-- Success state -->
          <div v-if="submitted" class="flex flex-col items-center gap-4 py-6 text-center" role="status">
            <AppIcon :path="mdiCheckCircle" :size="52" class="text-primary-deep" />
            <h2 class="text-xl font-bold text-fg">{{ t("contact.success_title") }}</h2>
            <p class="max-w-sm text-fg-muted">{{ t("contact.success_body") }}</p>
            <button
              type="button"
              class="rounded-control bg-primary-fill px-6 py-2.5 font-bold text-white transition hover:opacity-90"
              @click="reset"
            >
              {{ t("contact.success_again") }}
            </button>
          </div>

          <!-- Form -->
          <form v-else class="flex flex-col gap-5" novalidate @submit="onSubmit">
            <p class="text-xs text-fg-muted">{{ t("contact.form_hint") }}</p>

            <div class="grid gap-5 sm:grid-cols-2">
              <AppTextField
                name="name"
                :label="`${t('contact.label_name')} *`"
                :placeholder="t('contact.placeholder_name')"
                autocomplete="name"
              />
              <AppTextField
                name="email"
                type="email"
                :label="`${t('contact.label_email')} *`"
                placeholder="example@domain.com"
                autocomplete="email"
              />
            </div>

            <AppTextField
              name="phone"
              type="tel"
              :label="`${t('contact.label_phone')} (${t('auth.optional')})`"
              :placeholder="t('contact.placeholder_phone')"
              autocomplete="tel"
            />

            <AppTextArea
              name="message"
              :label="`${t('contact.label_message')} *`"
              :placeholder="t('contact.placeholder_message')"
              :rows="5"
            />

            <button
              type="submit"
              class="inline-flex h-12 min-w-40 items-center justify-center self-start rounded-control bg-primary-fill px-9 font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="loading"
              :aria-busy="loading"
            >
              <span v-if="loading" class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              <span v-else>{{ t("contact.submit") }}</span>
            </button>

            <p v-if="serverError" class="text-sm text-danger-deep" role="alert">{{ serverError }}</p>
          </form>
        </div>

        <!-- Info panel -->
        <aside
          class="relative overflow-hidden rounded-card bg-gradient-to-br from-primary-deep to-primary p-8 text-white"
          :aria-label="t('contact.info_title')"
        >
          <AppIcon :path="mdiCompassOutline" :size="32" class="mb-5 text-white/75" />
          <h2 class="mb-3 text-xl font-bold">{{ t("contact.info_title") }}</h2>
          <p class="mb-8 text-sm leading-7 text-white/90">{{ t("contact.info_body") }}</p>

          <!-- Official channels only (site settings via useContactInfo); each
               row hides until the admin sets it. -->
          <div v-if="hasAny" class="flex flex-col gap-5">
            <a v-if="contact.email" :href="contactLinks.email!" class="flex items-center gap-3 text-sm transition hover:opacity-85">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-surface bg-white/15">
                <AppIcon :path="mdiEmailOutline" :size="18" />
              </span>
              <span dir="ltr">{{ contact.email }}</span>
            </a>
            <a
              v-if="contact.whatsapp"
              :href="contactLinks.whatsapp!"
              target="_blank"
              rel="noopener"
              class="flex items-center gap-3 text-sm transition hover:opacity-85"
            >
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-surface bg-white/15">
                <AppIcon :path="mdiWhatsapp" :size="18" />
              </span>
              <span dir="ltr">{{ contact.whatsapp }}</span>
            </a>
            <a v-if="contact.phone" :href="contactLinks.phone!" class="flex items-center gap-3 text-sm transition hover:opacity-85">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-surface bg-white/15">
                <AppIcon :path="mdiPhone" :size="18" />
              </span>
              <span dir="ltr">{{ contact.phone }}</span>
            </a>
            <div v-if="contact.hours" class="flex items-center gap-3 text-sm">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-surface bg-white/15">
                <AppIcon :path="mdiClockOutline" :size="18" />
              </span>
              <span>{{ contact.hours }}</span>
            </div>
          </div>

          <span class="pointer-events-none absolute -bottom-16 end-[-60px] h-44 w-44 rounded-full bg-white/5" aria-hidden="true" />
          <span class="pointer-events-none absolute -top-8 start-[-30px] h-24 w-24 rounded-full bg-white/[0.04]" aria-hidden="true" />
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as z from "zod";
import {
  mdiCheckCircle,
  mdiCompassOutline,
  mdiEmailOutline,
  mdiWhatsapp,
  mdiPhone,
  mdiClockOutline,
} from "@mdi/js";

const { t } = useI18n();
const { loading, submit } = useContact();

const submitted = ref(false);
const serverError = ref("");

const { info: contact, links: contactLinks, hasAny } = useContactInfo();

// Localized schema mirroring the API's ContactUsRequest (QA reply §1): name
// 2–50 letters/spaces/' . -, email ≤255, phone optional 7–20 digits, message
// 5–255 (the DB column is 255). Every rule carries its own message so no
// English zod default ("Invalid input") reaches the UI. `error` on z.string()
// covers a field that was never touched (undefined), i.e. an empty submit.
const NAME_MAX = 50;
const MESSAGE_MIN = 5;
const MESSAGE_MAX = 255;
const NAME_RE = /^[\p{L}\p{M}\s'.\-]+$/u;
const schema = computed(() => {
  const required = t("contact.errors.required");
  return toTypedSchema(
    z.object({
      name: z
        .string({ error: required })
        .trim()
        .min(1, required)
        .min(2, t("contact.errors.name"))
        .max(NAME_MAX, t("contact.errors.name_max", { max: NAME_MAX }))
        .regex(NAME_RE, t("contact.errors.name_chars")),
      email: z
        .string({ error: required })
        .trim()
        .min(1, required)
        .max(255, t("contact.errors.email"))
        .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, t("contact.errors.email")),
      // Optional; when given, 7–20 digits (`+`, spaces and `-` allowed).
      phone: z
        .string()
        .trim()
        .optional()
        .refine((v) => !v || (/^\+?[\d\s-]+$/.test(v) && v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 20), t("contact.errors.phone")),
      message: z
        .string({ error: required })
        .trim()
        .min(1, required)
        .min(MESSAGE_MIN, t("contact.errors.message", { min: MESSAGE_MIN }))
        .max(MESSAGE_MAX, t("contact.errors.message_max", { max: MESSAGE_MAX })),
    })
  );
});

const { handleSubmit, resetForm, setFieldError } = useForm({ validationSchema: schema });

const FIELDS = ["name", "email", "phone", "message"] as const;

const onSubmit = handleSubmit(async (values) => {
  serverError.value = "";
  try {
    await submit({ ...values, phone: values.phone || undefined });
    submitted.value = true;
  } catch (err) {
    const throttled = rateLimitMessage(err, t);
    if (throttled) {
      serverError.value = throttled;
      return;
    }
    // Map Laravel's `errors` bag onto the matching fields; anything else is a
    // generic failure message.
    const { status, fields, message } = parseAuthError(err);
    let mapped = false;
    for (const key of FIELDS) {
      if (fields[key]) {
        setFieldError(key, fields[key]);
        mapped = true;
      }
    }
    if (!mapped) {
      serverError.value = status === 422 && message ? message : t("contact.server_error");
    }
  }
});

function reset() {
  resetForm();
  submitted.value = false;
  serverError.value = "";
}

usePageSeo({
  title: () => t("contact.seo_title"),
  description: () => t("contact.seo_description"),
});
</script>
