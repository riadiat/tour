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
            <AppIcon :path="mdiCheckCircle" :size="52" class="text-primary" />
            <h2 class="text-xl font-bold text-fg">{{ t("contact.success_title") }}</h2>
            <p class="max-w-sm text-fg-muted">{{ t("contact.success_body") }}</p>
            <button
              type="button"
              class="rounded-control bg-primary-deep px-6 py-2.5 font-bold text-white transition hover:opacity-90"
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
              :label="`${t('contact.label_phone')} *`"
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
              class="inline-flex h-12 min-w-40 items-center justify-center self-start rounded-control bg-primary-deep px-9 font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="loading"
              :aria-busy="loading"
            >
              <span v-if="loading" class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              <span v-else>{{ t("contact.submit") }}</span>
            </button>

            <p v-if="serverError" class="text-sm text-danger" role="alert">{{ serverError }}</p>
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

          <div class="flex flex-col gap-5">
            <a
              :href="`mailto:${t('contact.info_email')}`"
              class="flex items-center gap-3 text-sm transition hover:opacity-85"
            >
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-surface bg-white/15">
                <AppIcon :path="mdiEmailOutline" :size="18" />
              </span>
              <span dir="ltr">{{ t("contact.info_email") }}</span>
            </a>
            <a
              :href="`https://wa.me/${t('contact.info_phone').replace(/[^\d]/g, '')}`"
              target="_blank"
              rel="noopener"
              class="flex items-center gap-3 text-sm transition hover:opacity-85"
            >
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-surface bg-white/15">
                <AppIcon :path="mdiWhatsapp" :size="18" />
              </span>
              <span dir="ltr">{{ t("contact.info_phone") }}</span>
            </a>
            <div class="flex items-center gap-3 text-sm">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-surface bg-white/15">
                <AppIcon :path="mdiMapMarker" :size="18" />
              </span>
              <span>{{ t("contact.info_address") }}</span>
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
  mdiMapMarker,
} from "@mdi/js";

const { t } = useI18n();
const { loading, submit } = useContact();

const submitted = ref(false);
const serverError = ref("");

// Localized schema — errors follow the active language.
const schema = computed(() =>
  toTypedSchema(
    z.object({
      name: z.string().min(2, t("contact.errors.name")),
      email: z.string().regex(/.+@.+\..+/, t("contact.errors.email")),
      phone: z.string().min(6, t("contact.errors.phone")),
      message: z.string().min(10, t("contact.errors.message")),
    })
  )
);

const { handleSubmit, resetForm } = useForm({ validationSchema: schema });

const onSubmit = handleSubmit(async (values) => {
  serverError.value = "";
  try {
    await submit(values);
    submitted.value = true;
  } catch {
    serverError.value = t("contact.server_error");
  }
});

function reset() {
  resetForm();
  submitted.value = false;
  serverError.value = "";
}

useSeoMeta({
  title: () => t("contact.seo_title"),
  description: () => t("contact.seo_description"),
});
</script>
