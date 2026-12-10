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
      <CompanyButton variant="outline" @click="fileInput?.click()">{{ t("company.settings.change_logo") }}</CompanyButton>
      <input ref="fileInput" type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" class="hidden" @change="onFile" />
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <AppTextField name="nameAr" :label="t('company.settings.fields.name_ar')" />
      <AppTextField name="nameEn" :label="t('company.settings.fields.name_en')" dir="ltr" />
      <AppTextField name="email" type="email" :label="t('company.settings.fields.email')" dir="ltr" autocomplete="email" />
      <AppTextField name="phone" type="tel" :label="t('company.settings.fields.phone')" dir="ltr" autocomplete="tel" />
      <AppTextField name="cities" readonly :label="t('company.settings.fields.cities')" :hint="t('company.settings.via_support')" />
      <AppTextField name="languages" readonly :label="t('company.settings.fields.languages')" :hint="t('company.settings.via_support')" />
      <div class="sm:col-span-2">
        <AppTextArea name="bio" :rows="3" :label="t('company.settings.fields.bio')" />
      </div>
    </div>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
const props = defineProps<{ name: string; logo: string; file: File | null }>();
const emit = defineEmits<{ "update:file": [file: File | null] }>();

const { t } = useI18n();
const fileInput = ref<HTMLInputElement>();
const logoError = ref("");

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
