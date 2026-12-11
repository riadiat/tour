<template>
  <CompanyLinkCard :title="t('company.settings.sections.profile')">
    <!-- Logo and its rules on the start edge, "change" on the end. -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <CompanyAvatar :name="name" :src="preview || logo" large />
        <div>
          <p class="text-sm font-bold text-fg">{{ t("company.settings.logo") }}</p>
          <p class="text-xs text-fg-muted">{{ t("company.settings.logo_hint") }}</p>
          <p v-if="logoError" class="text-xs text-danger-deep" role="alert">{{ logoError }}</p>
        </div>
      </div>
      <CompanyButton v-if="editable" variant="outline" @click="fileInput?.click()">{{ t("company.settings.change_logo") }}</CompanyButton>
      <input ref="fileInput" type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" class="hidden" @change="onFile" />
    </div>

    <!-- Registered details: read-only, changed through support. -->
    <dl class="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
      <div v-for="row in readonly" :key="row.label" class="min-w-0">
        <dt class="text-xs text-fg-muted">{{ row.label }}</dt>
        <dd class="mt-0.5 break-words font-semibold text-fg" :dir="row.ltr ? 'ltr' : undefined">{{ row.value }}</dd>
      </div>
    </dl>
    <p class="text-xs text-fg-muted">{{ t("company.settings.readonly_note") }}</p>

    <!-- What the API lets an approved company change itself. -->
    <div v-if="editable" class="grid gap-4 sm:grid-cols-2">
      <AppTextField name="website" type="url" :label="t('company.settings.fields.website')" dir="ltr" placeholder="https://" />
      <AppTextField name="jobTitle" :label="t('company.settings.fields.job_title')" />
    </div>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import type { CompanyProfile } from "~/composables/useCompanySettings";

const props = defineProps<{ name: string; logo: string; file: File | null; profile: CompanyProfile; editable: boolean }>();
const emit = defineEmits<{ "update:file": [file: File | null] }>();

const { t } = useI18n();
const fileInput = ref<HTMLInputElement>();
const logoError = ref("");

const readonly = computed(() => {
  const p = props.profile;
  return [
    { label: t("company.settings.fields.name_ar"), value: p.nameAr },
    { label: t("company.settings.fields.name_en"), value: p.nameEn, ltr: true },
    { label: t("company.settings.fields.contact"), value: p.contactName },
    { label: t("company.settings.fields.email"), value: p.email, ltr: true },
    { label: t("company.settings.fields.phone"), value: p.phone, ltr: true },
    { label: t("company.settings.fields.specialization"), value: p.specialization },
    { label: t("company.settings.fields.cities"), value: p.cities },
    { label: t("company.settings.fields.services"), value: p.services },
    { label: t("company.settings.fields.tax_number"), value: p.taxNumber, ltr: true },
  ].filter((r) => r.value);
});

/** Local preview of a newly picked logo. */
const preview = ref("");
watch(
  () => props.file,
  (f, _, onCleanup) => {
    if (!f || !import.meta.client) return void (preview.value = "");
    const url = URL.createObjectURL(f);
    preview.value = url;
    onCleanup(() => URL.revokeObjectURL(url));
  }
);

function onFile(e: Event) {
  const input = e.target as HTMLInputElement;
  const f = input.files?.[0];
  input.value = "";
  if (!f) return;
  if (f.size > 2 * 1024 * 1024) return void (logoError.value = t("company.settings.logo_too_big"));
  logoError.value = "";
  emit("update:file", f);
}
</script>
