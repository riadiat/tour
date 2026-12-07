<template>
  <form class="flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
    <CompanyPageHeader :title="t('guide.account.title')" :subtitle="subtitle">
      <template #actions>
        <CompanyButton
          variant="outline"
          :to="publicPath || undefined"
          :disabled="!publicPath"
          :title="publicPath ? undefined : t('guide.account.preview_unavailable')"
        >
          {{ t("guide.account.preview_cta") }}
        </CompanyButton>
        <CompanyButton type="submit" :disabled="!account || saving">
          {{ saving ? t("guide.account.saving") : t("guide.account.save") }}
        </CompanyButton>
      </template>
    </CompanyPageHeader>

    <p
      v-if="saveMessage"
      class="rounded-[10px] border px-4 py-3 text-sm"
      :class="saveOk ? 'border-success/40 bg-success/10 text-success' : 'border-danger/40 bg-danger/10 text-danger'"
      :role="saveOk ? 'status' : 'alert'"
    >
      {{ saveMessage }}
    </p>

    <!-- Loading (first load only) -->
    <div
      v-if="pending && !loaded"
      class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]"
      aria-busy="true"
      :aria-label="t('guide.loading')"
    >
      <div class="flex flex-col gap-5">
        <div class="h-[560px] animate-pulse rounded-card bg-surface-muted" />
        <div class="h-72 animate-pulse rounded-card bg-surface-muted" />
      </div>
      <div class="flex flex-col gap-5">
        <div class="h-[460px] animate-pulse rounded-card bg-surface-muted" />
        <div class="h-56 animate-pulse rounded-card bg-surface-muted" />
      </div>
    </div>

    <p
      v-else-if="unavailable"
      class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted"
    >
      {{ t("guide.account.unavailable") }}
    </p>

    <div
      v-else-if="error && !loaded"
      class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
      role="alert"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.account.load_error") }}</p>
      <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <!-- Form column leads on the start (right) edge; preview trails. -->
    <div v-else-if="account" class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div class="flex min-w-0 flex-col gap-5">
        <GuideAccountPersonal
          :photo="photoUrl"
          :cities="cityOptions"
          :experiences="experienceOptions"
          :disabled="saving"
          @pick="pickPhoto"
          @remove="removePhoto"
        />
        <GuideAccountLicence :documents="documents" />
        <GuideAccountSkills
          :specialties="specialtyOptions"
          :languages="languageOptions"
          :max-specialties="maxSpecialties"
        />
      </div>

      <div class="flex flex-col gap-5 lg:sticky lg:top-8">
        <GuideAccountPreview
          :name="values.display_name || values.name || ''"
          :headline="headline"
          :photo="photoUrl"
          :bio="values.bio || ''"
          :female="female"
          :licensed="account.licence?.status === 'verified'"
          :years="account.years"
          :tours="account.tours"
          :rating="account.rating"
          :url="publicUrl"
        />
        <GuideAccountVisibility v-model="visibility" :disabled="saving" />
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import type { GuideVisibility } from "~/composables/useGuideAccount";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const localePath = useLocalePath();
const requestUrl = useRequestURL();
const { dashboard } = useGuideDashboard();
const {
  account,
  specialtyOptions,
  languageOptions,
  experienceOptions,
  maxSpecialties,
  cityOptions,
  saving,
  save,
  loaded,
  pending,
  error,
  unavailable,
  refresh,
} = useGuideAccount();

const schema = computed(() =>
  toTypedSchema(
    z.object({
      name: z.string().trim().min(2, t("guide.account.errors.name")),
      display_name: z.string().trim().min(2, t("guide.account.errors.display_name")),
      email: z.string().trim().email(t("guide.account.errors.email")),
      phone: z.string().trim().regex(/^\+?[\d\s-]{8,16}$/, t("guide.account.errors.phone")),
      city_id: z.string().optional().default(""),
      experience_range: z.string().optional().default(""),
      bio: z.string().trim().max(600, t("guide.account.errors.bio")).optional().default(""),
      specialties: z.array(z.string()).default([]),
      languages: z.array(z.string()).min(1, t("guide.account.errors.languages")),
    })
  )
);

const { handleSubmit, resetForm, values } = useForm({ validationSchema: schema });
const visibility = ref<GuideVisibility>({ searchable: true, clientRequests: true, companyAssignments: true, showPhone: false });

// Photo: a picked file previews locally; `null` marks it for removal.
const newPhoto = ref<File | null | undefined>(undefined);
const localPreview = ref("");
const photoUrl = computed(() =>
  newPhoto.value === null ? "" : localPreview.value || account.value?.photo || ""
);

function pickPhoto(file: File) {
  if (localPreview.value) URL.revokeObjectURL(localPreview.value);
  newPhoto.value = file;
  localPreview.value = URL.createObjectURL(file);
}
function removePhoto() {
  if (localPreview.value) URL.revokeObjectURL(localPreview.value);
  localPreview.value = "";
  newPhoto.value = null;
}
onBeforeUnmount(() => localPreview.value && URL.revokeObjectURL(localPreview.value));

// Fill the form from the API (and again after a successful save).
watch(
  account,
  (a) => {
    if (!a) return;
    resetForm({
      values: {
        name: a.name,
        display_name: a.displayName,
        email: a.email,
        phone: a.phone,
        city_id: a.cityId,
        experience_range: a.experience,
        bio: a.bio,
        specialties: a.specialties,
        languages: a.languages,
      },
    });
    visibility.value = { ...a.visibility };
  },
  { immediate: true }
);

// Gendered copy ("كمرشدة" / "كمرشد").
const female = computed(() => account.value?.female || dashboard.value.user.female);
const subtitle = computed(() => t(female.value ? "guide.account.subtitle_f" : "guide.account.subtitle_m"));

/** "Licensed guide · Riyadh" unless the API sends its own headline. */
const headline = computed(() => {
  const a = account.value;
  if (!a) return "";
  if (a.headline) return a.headline;
  const city = cityOptions.value.find((c) => c.value === values.city_id)?.label || a.city;
  const role = t(female.value ? "guide.account.preview.role_f" : "guide.account.preview.role_m");
  return [role, city].filter(Boolean).join(" · ");
});

const documents = computed(() => {
  const a = account.value;
  return a ? [...(a.licence ? [a.licence] : []), ...a.certificates] : [];
});

const publicPath = computed(() => (account.value?.publicId ? localePath(`/guides/${account.value.publicId}`) : ""));
const publicUrl = computed(() => (publicPath.value ? `${requestUrl.origin}${publicPath.value}` : ""));

const saveMessage = ref("");
const saveOk = ref(false);

const onSubmit = handleSubmit(async (v) => {
  saveMessage.value = "";
  try {
    await save({
      name: v.name,
      display_name: v.display_name,
      email: v.email,
      phone: v.phone,
      city_id: v.city_id ?? "",
      experience_range: v.experience_range ?? "",
      bio: v.bio ?? "",
      specialties: v.specialties ?? [],
      languages: v.languages,
      visibility: visibility.value,
      image: newPhoto.value,
    });
    newPhoto.value = undefined;
    if (localPreview.value) URL.revokeObjectURL(localPreview.value);
    localPreview.value = "";
    saveOk.value = true;
    saveMessage.value = t("guide.account.saved");
  } catch (e) {
    const status = (e as { statusCode?: number; status?: number })?.statusCode ?? (e as { status?: number })?.status;
    saveOk.value = false;
    saveMessage.value =
      status === 404 || status === 405
        ? t("guide.account.save_unavailable")
        : (e as { data?: { message?: string } })?.data?.message || t("guide.account.save_error");
  }
});

useSeoMeta({ title: () => t("guide.account.title") });
</script>
