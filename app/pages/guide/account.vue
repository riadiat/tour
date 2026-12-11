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
      class="rounded-tile border px-4 py-3 text-sm"
      :class="saveOk ? 'border-success/40 bg-success/10 text-success-deep' : 'border-danger/40 bg-danger/10 text-danger-deep'"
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
          :info="info"
          :disabled="saving"
          @pick="pickPhoto"
        />
        <GuideAccountLicence :documents="documents" :help-path="localePath({ path: '/guide/help', query: { ticket: 'licence' } })" />
        <GuideAccountSkills
          :specialties="specialtyOptions"
          :languages="languageOptions"
          :max-specialties="maxSpecialties"
        />
      </div>

      <div class="flex flex-col gap-5 lg:sticky lg:top-8">
        <GuideAccountPreview
          :name="account.displayName || account.name"
          :headline="headline"
          :photo="photoUrl"
          :bio="values.bio ?? ''"
          :female="female"
          :licensed="account.licence?.status === 'verified'"
          :years="account.years"
          :tours="account.tours"
          :rating="account.rating"
          :url="publicUrl"
        />
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const localePath = useLocalePath();
const requestUrl = useRequestURL();
const { dashboard } = useGuideDashboard();
const {
  account,
  specialtyOptions,
  languageOptions,
  maxSpecialties,
  cityOptions,
  formSource,
  saving,
  save,
  loaded,
  pending,
  error,
  unavailable,
  refresh,
  ready,
} = useGuideAccount();

const schema = computed(() =>
  toTypedSchema(
    z.object({
      // No `.default()`: @vee-validate/zod 4.15 reads zod v3's `_def.defaultValue()`
      // and crashes on zod v4. Starting values come from `initialValues` below.
      job_title: z.string().trim().max(100, t("guide.account.errors.job_title")).optional(),
      gender: z.enum(["male", "female", ""]).optional(),
      bio: z.string().trim().max(600, t("guide.account.errors.bio")).optional(),
      specialties: z.array(z.string()).optional(),
      languages: z.array(z.string()).min(1, t("guide.account.errors.languages")),
      coverage_city_ids: z.array(z.string()).optional(),
    })
  )
);

/** Form values (codes / ids) from the account, resolved against the lookups. */
function formValues(f: typeof formSource.value) {
  return {
    job_title: f?.job_title ?? "",
    gender: f?.gender ?? "",
    bio: f?.bio ?? "",
    specialties: f?.specialties ?? [],
    languages: f?.languages ?? [],
    coverage_city_ids: f?.coverage_city_ids ?? [],
  };
}

const { handleSubmit, resetForm, setFieldError, values, meta } = useForm({
  validationSchema: schema,
  initialValues: formValues(formSource.value),
});

// Photo: a picked file previews locally until it's saved.
const newPhoto = ref<File | undefined>(undefined);
const localPreview = ref("");
const photoUrl = computed(() => localPreview.value || account.value?.photo || "");

function pickPhoto(file: File) {
  if (localPreview.value) URL.revokeObjectURL(localPreview.value);
  newPhoto.value = file;
  localPreview.value = URL.createObjectURL(file);
}
onBeforeUnmount(() => localPreview.value && URL.revokeObjectURL(localPreview.value));

// Fill the form from the API (and again after a successful save). The lookups
// that turn labels / names into codes / ids may land after the account: keep
// refilling until they've all settled, unless the guide already started editing.
watch(
  formSource,
  (f, old) => {
    if (!f) return;
    if (meta.value.dirty && old?.ready) return;
    resetForm({ values: formValues(f) });
  },
  { deep: true }
);

// SSR: the account lands after setup and watchers don't run on the server, so
// without this the HTML had every chip unselected. Hydration patches the chips'
// aria-pressed but never `class`, so selected chips kept the unselected look.
onServerPrefetch(async () => {
  await ready();
  if (formSource.value) resetForm({ values: formValues(formSource.value) });
});

// Gendered copy ("كمرشدة" / "كمرشد"): the chosen gender, live while editing.
const female = computed(() =>
  values.gender ? values.gender === "female" : account.value?.female || dashboard.value.user.female
);
const subtitle = computed(() => t(female.value ? "guide.account.subtitle_f" : "guide.account.subtitle_m"));

/** Read-only details shown above the editable fields. */
const info = computed(() => {
  const a = account.value;
  return { name: a?.name ?? "", email: a?.email ?? "", phone: a?.phone ?? "", experience: a?.experienceLabel ?? "" };
});

/** "Licensed guide · Riyadh" unless the guide wrote a job title. */
const headline = computed(() => {
  const a = account.value;
  if (!a) return "";
  if (values.job_title?.trim()) return values.job_title.trim();
  if (a.headline) return a.headline;
  const city = cityOptions.value.find((c) => c.value === values.coverage_city_ids?.[0])?.label || a.city;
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
      job_title: v.job_title ?? "",
      gender: v.gender ?? "",
      city_id: "",
      bio: v.bio ?? "",
      specialties: v.specialties ?? [],
      languages: v.languages,
      coverage_city_ids: v.coverage_city_ids ?? [],
      photo: newPhoto.value,
    });
    // Saved values become the new baseline (clears `dirty`, so later API
    // refills, e.g. the re-read bio, apply again).
    resetForm({ values: { ...v, bio: v.bio ?? "", job_title: v.job_title ?? "", gender: v.gender ?? "" } });
    newPhoto.value = undefined;
    if (localPreview.value) URL.revokeObjectURL(localPreview.value);
    localPreview.value = "";
    saveOk.value = true;
    saveMessage.value = t("guide.account.saved");
  } catch (e) {
    saveOk.value = false;
    const { status, fields } = parseAuthError(e);
    // 422: our own wording under each field, never the API's (English) text.
    const shown = status === 422 ? showFieldErrors(fields) : 0;
    saveMessage.value = !shown
      ? t("guide.account.save_error")
      : Object.keys(fields).some((k) => k.startsWith("photo"))
        ? t("guide.account.errors.photo_invalid")
        : t("guide.account.errors.fix_fields");
  }
});

/** API field (`languages.0`, `coverage_city_ids.1`…) → form field + Arabic message. */
const FIELD_ERRORS: Record<string, { field: "job_title" | "gender" | "bio" | "specialties" | "languages" | "coverage_city_ids"; key: string }> = {
  gender: { field: "gender", key: "gender" },
  languages: { field: "languages", key: "language_invalid" },
  specialties: { field: "specialties", key: "specialty_invalid" },
  coverage_city_ids: { field: "coverage_city_ids", key: "city_invalid" },
  city_id: { field: "coverage_city_ids", key: "city_invalid" },
  job_title: { field: "job_title", key: "job_title" },
  bio: { field: "bio", key: "bio" },
};

function showFieldErrors(fields: Record<string, string>): number {
  let shown = 0;
  for (const name of Object.keys(fields)) {
    const base = name.split(".")[0] ?? name;
    if (base === "photo") {
      shown++;
      continue;
    }
    const hit = FIELD_ERRORS[base];
    if (hit) {
      setFieldError(hit.field, t(`guide.account.errors.${hit.key}`));
      shown++;
    }
  }
  return shown;
}

useSeoMeta({ title: () => t("guide.account.title") });
</script>
