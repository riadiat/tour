<template>
  <AuthReview v-if="phase === 'review'" variant="guide" :reference="requestNumber" />

  <AuthShell
    v-else
    variant="guide"
    wide
    :back-to="phase === 'account' ? localePath('/') : undefined"
    :back-label="phase === 'account' ? undefined : t('auth.back')"
    @back="goBack"
  >
    <div class="flex flex-col gap-6">
      <div class="flex flex-col items-center gap-3">
        <AuthRoleBadge :label="t('auth.guide.badge')" tone="guide" />
        <AuthStepper v-if="phase !== 'otp'" :steps="steps" :current="currentStep" class="w-full max-w-sm" />
      </div>

      <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-meta font-semibold text-danger-deep" role="alert">
        {{ formError }}
      </p>
      <p v-else-if="draftNotice" class="rounded-xl bg-primary/10 px-4 py-3 text-meta font-semibold text-primary-deep" role="status">
        {{ draftNotice }}
      </p>

      <!-- ── Email OTP ─────────────────────────────────────────────── -->
      <div v-if="phase === 'otp'" class="flex flex-col items-center gap-5 text-center">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-bold text-ink">{{ t("auth.otp.title_email") }}</h1>
          <p class="text-sm text-ink-muted">{{ t("auth.otp.subtitle_email") }}</p>
          <p class="mt-1 flex items-center justify-center gap-2 text-sm font-semibold text-ink">
            <span dir="ltr">{{ form.email }}</span>
            <button type="button" class="font-semibold text-primary-deep underline" @click="editEmail">
              {{ t("auth.otp.edit_email") }}
            </button>
          </p>
        </div>

        <AuthField :label="t('auth.otp.label')" class="w-full items-center">
          <AuthOtp v-model="form.otp" @complete="verifyOtp" />
        </AuthField>

        <p class="text-xs text-ink-muted">
          <button
            v-if="otpSeconds === 0"
            type="button"
            class="font-semibold text-primary-deep hover:underline"
            @click="resend"
          >
            {{ t("auth.otp.resend") }}
          </button>
          <span v-else>{{ t("auth.otp.timer", { time: mmss }) }}</span>
        </p>

        <button
          type="button"
          class="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-fill py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover disabled:bg-primary-fill/40"
          :disabled="form.otp.length < 4 || pending"
          :aria-busy="pending || undefined"
          @click="verifyOtp"
        >
          <AppSpinner v-if="pending" />
          {{ pending ? t("auth.verifying") : t("auth.otp.verify") }}
        </button>
      </div>

      <!-- ── Step 1 · Account ──────────────────────────────────────── -->
      <form v-else-if="phase === 'account'" class="flex flex-col gap-4" novalidate @submit.prevent="next" @focusout="onBlur">
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-ink">{{ t("auth.guide.s1_title") }}</h1>
          <p class="text-sm text-ink-muted">{{ t("auth.guide.s1_subtitle") }}</p>
        </div>

        <!-- Nafath promo -->
        <div class="flex flex-col gap-2 rounded-xl bg-primary-darkest p-4 text-start text-white">
          <p class="text-sm font-bold">{{ t("auth.nafath_title") }}</p>
          <p class="text-xs text-white/75">{{ t("auth.nafath_sub") }}</p>
          <button type="button" class="mt-1 rounded-lg bg-white/15 py-2.5 text-sm font-bold text-white transition hover:bg-white/25">
            {{ t("auth.nafath_btn") }}
          </button>
        </div>

        <div class="flex items-center gap-2.5">
          <span class="h-px flex-1 bg-ink-divider" />
          <span class="text-xs text-ink-muted">{{ t("auth.or_data") }}</span>
          <span class="h-px flex-1 bg-ink-divider" />
        </div>

        <AuthField :label="t('auth.guide.f_name')" required :error="errors.name">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.name" data-field="name" autocomplete="name" :placeholder="t('auth.guide.f_name_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_phone')" required :hint="t('auth.guide.f_phone_hint')" :error="errors.phone">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.phone" data-field="phone" type="tel" autocomplete="tel-national" placeholder="55 123 4567" :invalid="invalid">
              <template #prefix><span dir="ltr">🇸🇦 +966</span></template>
            </AuthInput>
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_email')" required :error="errors.email">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.email" data-field="email" type="email" autocomplete="email" :placeholder="t('auth.guide.f_email_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_password')" required :hint="t('auth.guide.f_password_hint')" :error="errors.password">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.password" data-field="password" type="password" autocomplete="new-password" :placeholder="t('auth.guide.f_password_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <button
          type="submit"
          class="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-fill py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover disabled:cursor-wait disabled:opacity-60"
          :disabled="pending"
          :aria-busy="pending || undefined"
        >
          <AppSpinner v-if="pending" />
          {{ pending ? t("auth.creating_account") : t("auth.next") }}
        </button>
        <p class="flex items-center justify-center gap-1.5 text-meta">
          <NuxtLink :to="localePath('/login')" class="font-bold text-primary-deep hover:underline">{{ t("auth.signin_here") }}</NuxtLink>
          <span class="text-ink-muted">{{ t("auth.have_account") }}</span>
        </p>
        <!-- No "save & continue later" here: until this step creates the
             account there is nothing (and no one) to save a draft for. -->
      </form>

      <!-- ── Step 2 · Professional profile ─────────────────────────── -->
      <form v-else-if="phase === 'profile'" class="flex flex-col gap-5" novalidate @submit.prevent="next" @focusout="onBlur">
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-ink">{{ t("auth.guide.s2_title") }}</h1>
          <p class="text-sm text-ink-muted">{{ t("auth.guide.s2_subtitle") }}</p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AuthField :label="t('auth.guide.f_country')" required :error="errors.country">
            <template #default="{ id, invalid }">
              <AuthSelect :id="id" v-model="form.country" :options="countryOptions" :placeholder="t('auth.fields.country_ph')" :invalid="invalid" />
            </template>
          </AuthField>
          <AuthField :label="t('auth.guide.f_city')" required :error="errors.city">
            <template #default="{ id, invalid }">
              <AuthSelect :id="id" v-model="form.city" :options="cityOptions" :placeholder="t('auth.fields.city_ph')" :invalid="invalid" />
            </template>
          </AuthField>
        </div>

        <!-- Drives "مرشد سياحي" / "مرشدة سياحية" across the site. -->
        <AuthField :label="t('auth.guide.f_gender')" required :error="errors.gender">
          <div data-field="gender">
            <AuthChips v-model="form.gender" :options="genderOptions" />
          </div>
        </AuthField>

        <AuthField :label="t('auth.guide.f_langs')" required :error="errors.langs">
          <AuthChips v-model="form.langs" :options="langOptions" multiple />
        </AuthField>

        <AuthField :label="t('auth.guide.f_exp')" required :error="errors.exp">
          <AuthChips v-model="form.exp" :options="expOptions" />
        </AuthField>

        <AuthField :label="t('auth.guide.f_spec')" required :hint="t('auth.guide.f_spec_hint')" :error="errors.spec">
          <AuthChips v-model="form.spec" :options="specOptions" multiple :max="maxSpecialties" />
        </AuthField>

        <AuthField :label="t('auth.guide.f_coverage')" required :hint="t('auth.guide.f_coverage_hint')" :error="errors.coverage">
          <AuthChips v-model="form.coverage" :options="cityOptions" multiple />
        </AuthField>

        <AuthField :label="t('auth.guide.f_bio')" optional :hint="t('auth.guide.f_bio_counter', { n: bioWords })">
          <template #default="{ id }">
            <textarea :id="id" v-model="form.bio" rows="3" class="auth-control resize-none" :placeholder="t('auth.guide.f_bio_ph')" />
          </template>
        </AuthField>

        <AuthWizardActions :next-label="t('auth.next')" :loading="pending" :loading-label="t('auth.saving')" @back="goBack" />
        <AuthSaveLater :loading="draftSaving" :disabled="pending" @click="saveDraft" />
      </form>

      <!-- ── Step 3 · Verification ─────────────────────────────────── -->
      <form v-else class="flex flex-col gap-5" novalidate @submit.prevent="submit" @focusout="onBlur">
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-ink">{{ t("auth.guide.s3_title") }}</h1>
          <p class="text-sm text-ink-muted">{{ t("auth.guide.s3_subtitle") }}</p>
        </div>

        <p class="flex items-center gap-2 rounded-xl bg-primary/10 p-3 text-xs text-primary-deep">
          <AppIcon :path="mdiLockOutline" :size="16" class="shrink-0" />{{ t("auth.guide.privacy_note") }}
        </p>

        <AuthField :label="t('auth.guide.f_license')" required :hint="t('auth.guide.f_license_hint')" :error="errors.license">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.license" data-field="license" :placeholder="t('auth.guide.f_license_ph')" dir="ltr" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_license_exp')" required :hint="t('auth.guide.f_license_exp_hint')" :error="errors.licenseExp">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.licenseExp" data-field="licenseExp" type="date" :min="todayIso()" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField
          :label="t('auth.guide.f_license_file')"
          :required="!saved.hasLicenseFile"
          :hint="saved.hasLicenseFile && !form.licenseFile ? t('auth.guide.file_on_record') : undefined"
          :error="errors.licenseFile"
        >
          <AuthFileUpload v-model="form.licenseFile" accept=".pdf,.jpg,.jpeg,.png" />
        </AuthField>

        <AuthField :label="t('auth.guide.f_id')" required :error="errors.idNumber">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.idNumber" data-field="idNumber" type="tel" :placeholder="t('auth.guide.f_id_ph')" dir="ltr" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField
          :label="t('auth.guide.f_photo')"
          :required="!saved.hasPhoto"
          :hint="saved.hasPhoto && !form.photoFile ? t('auth.guide.file_on_record') : undefined"
          :error="errors.photoFile"
        >
          <AuthFileUpload v-model="form.photoFile" accept=".jpg,.jpeg,.png" :formats="t('auth.guide.f_photo_formats')" />
        </AuthField>

        <AuthConsents v-model:terms="form.agreeTerms" v-model:privacy="form.agreePrivacy" :error="errors.consent" />

        <AuthWizardActions :next-label="t('auth.guide.submit')" :loading="pending" :loading-label="t('auth.sending')" @back="goBack" />
        <AuthSaveLater :loading="draftSaving" :disabled="pending" @click="saveDraft" />
      </form>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { mdiLockOutline } from "@mdi/js";
import type { GuideProfilePayload, Option, RegistrationState } from "~/types";

// Guests, or an account finishing its guide application (see middleware/guest.ts).
definePageMeta({ layout: "auth", middleware: "guest", resumeApplication: "guide" });

const { t, tm, rt } = useI18n();
const localePath = useLocalePath();
const authApi = useAuthApi();
const { startSession, isAuthenticated } = useAuth();
// Saved application, shared with the login redirect and the guest middleware
// (one GET guide-registration per page load).
const guideRegistration = useGuideRegistration();

useHead({ title: () => `${t("auth.guide.s1_title")} | ${t("brand")}` });

type Phase = "account" | "otp" | "profile" | "docs" | "review";
// A signed-in user already has an account: skip account creation + email code.
// Where they resume (profile / docs / review) comes from the saved application
// below (`GET guide-registration` → `current_step`).
const phase = ref<Phase>(isAuthenticated.value ? "profile" : "account");
const pending = ref(false);
const formError = ref<string | null>(null);
// "Save & continue later": its own loading flag + success message.
const draftSaving = ref(false);
const draftNotice = ref<string | null>(null);
const requestNumber = ref<string | undefined>();

const steps = computed(() => arr("auth.guide.steps"));
const currentStep = computed(() => (phase.value === "docs" ? 3 : phase.value === "profile" ? 2 : 1));

function arr(key: string) {
  return (tm(key) as unknown[]).map((m) => rt(m as never));
}

const form = reactive({
  name: "", phone: "", email: "", password: "",
  city: "", country: "", gender: "" as "" | "female" | "male", langs: [] as string[], exp: "", spec: [] as string[], coverage: [] as string[], bio: "",
  license: "", licenseExp: "", licenseFile: null as File | null, idNumber: "", photoFile: null as File | null,
  agreeTerms: false, agreePrivacy: false, otp: "",
});
type Field =
  | "name" | "phone" | "email" | "password"
  | "country" | "city" | "gender" | "langs" | "exp" | "spec" | "coverage"
  | "license" | "licenseExp" | "licenseFile" | "idNumber" | "photoFile" | "consent";
const errors = reactive<Record<string, string | undefined>>({});

// Files already uploaded in a saved draft: step 3 then doesn't require them
// again (the API keeps the old file unless a new one is sent).
const saved = reactive({ hasLicenseFile: false, hasPhoto: false });

const bioWords = computed(() => form.bio.trim().split(/\s+/).filter(Boolean).length);

// ── Profile-step option lists, loaded from the API (public endpoints). ──────
// Independent lookups: fetch in parallel instead of awaiting one after the other.
const [{ data: options }, { data: countryList }] = await Promise.all([
  useAsyncData("guide-options", () => authApi.guideOptions()),
  useAsyncData("countries", () => authApi.countries(), { default: () => [] }),
  // Saved progress (signed-in only). Prefills steps 2–3 and picks the step to
  // open, so a refresh after step 2 resumes at step 3 with everything filled.
  // Already loaded by the guest middleware: this resolves from the cache.
  guideRegistration.load(),
]);
const regState = guideRegistration.state;

/** `5`, `"5"`, `{ id: 5 }` or `{ value: "5" }` → "5" (API shapes vary). */
function idOf(v: unknown): string {
  if (v == null || v === "") return "";
  if (typeof v === "object") {
    const o = v as { id?: unknown; value?: unknown };
    return o.id != null ? String(o.id) : o.value != null ? String(o.value) : "";
  }
  return String(v);
}
function idsOf(v: unknown): string[] {
  return Array.isArray(v) ? v.map(idOf).filter(Boolean) : [];
}

type SavedProfile = {
  country?: unknown; city?: unknown; languages?: unknown; experience_range?: unknown;
  specialties?: unknown; coverage_cities?: unknown; bio?: unknown;
};
type SavedVerification = {
  license_number?: string | null; license_expires_at?: string | null;
  has_license_file?: boolean; photo_url?: string | null; terms_accepted?: boolean;
};
const savedProfile = computed(() => (regState.value?.profile ?? null) as SavedProfile | null);

// Cities of the saved country, loaded during SSR so the city / coverage
// selections render filled on first paint.
const { data: savedCities } = await useAsyncData(
  "guide-registration-cities",
  async () => {
    const country = idOf(savedProfile.value?.country);
    if (!country) return [];
    try {
      return await authApi.cities(Number(country), [idOf(savedProfile.value?.city), ...idsOf(savedProfile.value?.coverage_cities)]);
    } catch {
      return [];
    }
  },
  { default: () => [] }
);
const cityList = ref<{ id: number; name: string }[]>(savedCities.value ?? []);

const langOptions = computed<Option[]>(() => options.value?.languages ?? []);
const expOptions = computed<Option[]>(() => options.value?.experience_ranges ?? []);
const genderOptions = computed<Option[]>(() => [
  { value: "male", label: t("auth.guide.gender_male") },
  { value: "female", label: t("auth.guide.gender_female") },
]);
const specOptions = computed<Option[]>(() => options.value?.specialties ?? []);
const maxSpecialties = computed(() => options.value?.limits?.max_specialties ?? 3);
const countryOptions = computed<Option[]>(() =>
  (countryList.value ?? []).map((c) => ({ value: String(c.id), label: c.name }))
);
const cityOptions = computed<Option[]>(() =>
  cityList.value.map((c) => ({ value: String(c.id), label: c.name }))
);

/** Copy a saved application into the form and open its first incomplete step. */
function applySavedState(state: RegistrationState | null) {
  if (!state?.started) return;
  requestNumber.value = state.request_number ?? requestNumber.value;

  const p = savedProfile.value;
  if (p) {
    form.country = idOf(p.country);
    form.city = idOf(p.city);
    const g = String((p as Record<string, unknown>).gender ?? "").toLowerCase();
    const isFemale = (p as Record<string, unknown>).is_female;
    form.gender = g === "female" || g === "male" ? g : isFemale === true || isFemale === 1 ? "female" : isFemale === false || isFemale === 0 ? "male" : form.gender;
    form.langs = idsOf(p.languages);
    form.exp = idOf(p.experience_range);
    form.spec = idsOf(p.specialties);
    form.coverage = idsOf(p.coverage_cities);
    const bio = p.bio as string | { ar?: string; en?: string } | null | undefined;
    form.bio = typeof bio === "string" ? bio : (bio?.ar || bio?.en || "");
  }
  const v = (state.verification ?? null) as SavedVerification | null;
  if (v) {
    form.license = v.license_number ?? "";
    form.licenseExp = (v.license_expires_at ?? "").slice(0, 10);
    applySavedFiles(state);
    // One flag on the server for both consents (sent together).
    if (v.terms_accepted) form.agreeTerms = form.agreePrivacy = true;
  }

  if (state.status?.value === "approved") {
    // Already a guide: the dashboard is the right place.
    void navigateTo(localePath("/guide"), { replace: true });
    return;
  }
  if (state.current_step === "verification") phase.value = "docs";
  else if (state.current_step === "status") phase.value = "review";
  else phase.value = "profile";
}
applySavedState(regState.value ?? null);

function applySavedFiles(state: RegistrationState | null) {
  const v = (state?.verification ?? null) as SavedVerification | null;
  saved.hasLicenseFile = !!v?.has_license_file;
  saved.hasPhoto = !!v?.photo_url;
}

// Cities depend on the chosen country; reset dependent selections on change.
// Registered AFTER the prefill above so restoring a draft doesn't wipe it.
watch(() => form.country, async (country) => {
  form.city = "";
  form.coverage = [];
  cityList.value = [];
  if (!country) return;
  try {
    cityList.value = await authApi.cities(Number(country));
  } catch {
    cityList.value = [];
  }
});

// ── Pending email code survives a reload ────────────────────────────────────
// Between step 1 and the code there is no session yet, so a refresh used to
// drop back to step 1 (and re-submitting then fails: email already taken).
// Keep the email + request number in sessionStorage (tab-scoped, never sent
// to any server) until the code is verified.
const OTP_KEY = "guide_signup_otp";
function rememberOtp() {
  if (!import.meta.client) return;
  sessionStorage.setItem(OTP_KEY, JSON.stringify({ email: form.email.trim(), requestNumber: requestNumber.value }));
}
function forgetOtp() {
  if (import.meta.client) sessionStorage.removeItem(OTP_KEY);
}
onMounted(() => {
  if (isAuthenticated.value) return forgetOtp();
  try {
    const savedOtp = JSON.parse(sessionStorage.getItem(OTP_KEY) ?? "null") as { email?: string; requestNumber?: string } | null;
    if (savedOtp?.email) {
      form.email = savedOtp.email;
      requestNumber.value = savedOtp.requestNumber;
      phase.value = "otp";
      otpSeconds.value = 0; // the earlier countdown is gone; allow a resend now
    }
  } catch {
    forgetOtp();
  }
});

// OTP countdown (client-only).
const otpSeconds = ref(90);
let otpTimer: ReturnType<typeof setInterval> | undefined;
const mmss = computed(() => {
  const m = Math.floor(otpSeconds.value / 60);
  const s = otpSeconds.value % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
});
function startOtpTimer() {
  otpSeconds.value = 90;
  if (otpTimer) clearInterval(otpTimer);
  otpTimer = setInterval(() => {
    if (otpSeconds.value > 0) otpSeconds.value--;
    else if (otpTimer) clearInterval(otpTimer);
  }, 1000);
}
onBeforeUnmount(() => otpTimer && clearInterval(otpTimer));

// ── Validation: one rule per field, a specific message per rule ────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Saudi mobile, national part only: 5XXXXXXXX (accepts 05…, 9665…, +9665…). */
function nationalPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00966")) d = d.slice(5);
  else if (d.startsWith("966")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return d;
}
const todayIso = () => new Date().toISOString().slice(0, 10);

const rules: Record<Field, () => string | undefined> = {
  name: () => (form.name.trim() ? undefined : t("auth.required")),
  phone: () => {
    if (!form.phone.trim()) return t("auth.required");
    return /^5\d{8}$/.test(nationalPhone(form.phone)) ? undefined : t("auth.err_phone");
  },
  email: () => {
    if (!form.email.trim()) return t("auth.required");
    return EMAIL_RE.test(form.email.trim()) ? undefined : t("auth.login.err_email");
  },
  // Mirrors the backend rule (and the hint under the field): 8+ characters
  // with a digit, an uppercase and a lowercase letter.
  password: () => {
    if (!form.password) return t("auth.required");
    const ok = form.password.length >= 8 && /\d/.test(form.password) && /[A-Z]/.test(form.password) && /[a-z]/.test(form.password);
    return ok ? undefined : t("auth.err_password");
  },
  country: () => (form.country ? undefined : t("auth.required")),
  city: () => (form.city ? undefined : t("auth.required")),
  gender: () => (form.gender ? undefined : t("auth.required")),
  langs: () => (form.langs.length ? undefined : t("auth.required")),
  exp: () => (form.exp ? undefined : t("auth.required")),
  spec: () => (form.spec.length ? undefined : t("auth.required")),
  coverage: () => (form.coverage.length ? undefined : t("auth.required")),
  license: () => (form.license.trim() ? undefined : t("auth.required")),
  licenseExp: () => {
    if (!form.licenseExp) return t("auth.required");
    return form.licenseExp > todayIso() ? undefined : t("auth.err_license_exp");
  },
  licenseFile: () => (form.licenseFile || saved.hasLicenseFile ? undefined : t("auth.required")),
  idNumber: () => {
    const d = form.idNumber.replace(/\D/g, "");
    if (!d) return t("auth.required");
    return d.length === 10 ? undefined : t("auth.err_id_number");
  },
  photoFile: () => (form.photoFile || saved.hasPhoto ? undefined : t("auth.required")),
  consent: () => (form.agreeTerms && form.agreePrivacy ? undefined : t("auth.must_agree")),
};
const STEP_FIELDS: Record<"account" | "profile" | "docs", Field[]> = {
  account: ["name", "phone", "email", "password"],
  profile: ["country", "city", "gender", "langs", "exp", "spec", "coverage"],
  docs: ["license", "licenseExp", "licenseFile", "idNumber", "photoFile", "consent"],
};
const FIELD_SOURCE: Record<Field, () => unknown> = {
  name: () => form.name, phone: () => form.phone, email: () => form.email, password: () => form.password,
  country: () => form.country, city: () => form.city, gender: () => form.gender, langs: () => [...form.langs], exp: () => form.exp,
  spec: () => [...form.spec], coverage: () => [...form.coverage],
  license: () => form.license, licenseExp: () => form.licenseExp, licenseFile: () => form.licenseFile,
  idNumber: () => form.idNumber, photoFile: () => form.photoFile,
  consent: () => [form.agreeTerms, form.agreePrivacy],
};

// A field is "touched" once it was blurred with a value or its step was
// submitted; from then on it re-validates on every change, so an error clears
// as soon as the value becomes valid (and never goes stale).
const touched = new Set<Field>();
function validate(field: Field) {
  errors[field] = rules[field]();
  return !errors[field];
}
for (const field of Object.keys(FIELD_SOURCE) as Field[]) {
  watch(FIELD_SOURCE[field], () => {
    if (touched.has(field)) validate(field);
  });
}
/** focusout on a form: validate the blurred input (tagged with data-field). */
function onBlur(e: FocusEvent) {
  const field = (e.target as HTMLElement | null)?.dataset?.field as Field | undefined;
  if (!field || !(field in rules)) return;
  const value = FIELD_SOURCE[field]();
  if (!touched.has(field) && (value === "" || value == null)) return; // don't nag on tab-through
  touched.add(field);
  validate(field);
}
function validateStep(step: keyof typeof STEP_FIELDS) {
  let ok = true;
  for (const field of STEP_FIELDS[step]) {
    touched.add(field);
    if (!validate(field)) ok = false;
  }
  return ok;
}

function clearErrors() {
  for (const k of Object.keys(errors)) errors[k] = undefined;
  formError.value = null;
  draftNotice.value = null;
}
/** Surface a server error: field messages onto inputs, the rest as a banner. */
function applyServerError(e: unknown, map: Record<string, string> = {}, fallback = t("auth.err_generic")) {
  const { status, message, fields } = parseAuthError(e);
  // A crash (5xx) or a network failure carries no message meant for people
  // (Laravel answers "Server Error"): show our own text instead.
  if (!status || status >= 500) {
    formError.value = fallback;
    return;
  }
  let unplaced: string | null = null;
  for (const [apiField, value] of Object.entries(fields)) {
    const local = map[apiField] ?? apiField;
    if (local in rules) errors[local] = value;
    else unplaced = unplaced ?? value;
  }
  // Every message already sits under its field: don't repeat Laravel's summary.
  const placedAll = Object.keys(fields).length > 0 && !unplaced;
  formError.value = placedAll ? null : (unplaced ?? message ?? fallback);
}

const PROFILE_ERROR_MAP: Record<string, string> = {
  country_id: "country", city_id: "city", gender: "gender", is_female: "gender", languages: "langs", experience_range: "exp",
  specialties: "spec", coverage_city_ids: "coverage",
};
const DOCS_ERROR_MAP: Record<string, string> = {
  license_number: "license", license_expires_at: "licenseExp",
  license_file: "licenseFile", national_id_number: "idNumber", photo: "photoFile",
  accept_terms: "consent", accept_privacy: "consent",
};

/**
 * "احفظ وكمّل لاحقاً" on steps 2 and 3: saves what is filled in as a server
 * draft (`save_draft`: every field optional, whatever isn't sent is kept) and
 * stays on the step. GET guide-registration returns it all on the next visit.
 * Step 3 also uploads files already chosen; the ID number is sent to the API
 * like on submit (only its last 4 digits ever come back) and never stored
 * in the browser.
 */
async function saveDraft() {
  if (draftSaving.value || pending.value) return;
  clearErrors();
  draftSaving.value = true;
  try {
    let state: RegistrationState;
    if (phase.value === "profile") {
      const body: GuideProfilePayload = { save_draft: true };
      if (form.country) body.country_id = Number(form.country);
      if (form.city) body.city_id = Number(form.city);
      if (form.gender) Object.assign(body, genderFields());
      if (form.langs.length) body.languages = form.langs;
      if (form.exp) body.experience_range = form.exp;
      if (form.spec.length) body.specialties = form.spec;
      if (form.coverage.length) body.coverage_city_ids = form.coverage.map(Number);
      if (form.bio.trim()) body.bio = form.bio.trim();
      state = await authApi.guideProfile(body);
    } else if (phase.value === "docs") {
      const fd = new FormData();
      fd.append("save_draft", "1");
      if (form.license.trim()) fd.append("license_number", form.license.trim());
      if (form.licenseExp) fd.append("license_expires_at", form.licenseExp);
      if (form.licenseFile) fd.append("license_file", form.licenseFile);
      const id = form.idNumber.replace(/\D/g, "");
      if (id) fd.append("national_id_number", id);
      if (form.photoFile) fd.append("photo", form.photoFile);
      if (form.agreeTerms) fd.append("accept_terms", "1");
      if (form.agreePrivacy) fd.append("accept_privacy", "1");
      state = await authApi.guideVerification(fd);
    } else {
      return;
    }
    guideRegistration.set(state);
    if (phase.value === "docs") {
      // Uploaded: the server now holds them ("file on record"), so don't
      // send them again on submit.
      applySavedFiles(state);
      if (saved.hasLicenseFile) form.licenseFile = null;
      if (saved.hasPhoto) form.photoFile = null;
    }
    draftNotice.value = t("auth.draft_saved");
  } catch (e) {
    applyServerError(e, phase.value === "docs" ? DOCS_ERROR_MAP : PROFILE_ERROR_MAP, t("auth.draft_failed"));
  } finally {
    draftSaving.value = false;
  }
}

/**
 * Gender as the API may name it: `gender` (male|female) and `is_female` (the
 * flag it already returns). BACKEND: confirm which one it stores.
 */
function genderFields() {
  return { gender: form.gender as "female" | "male", is_female: form.gender === "female" };
}

async function next() {
  clearErrors();
  if (phase.value === "account") {
    if (!validateStep("account")) return;
    pending.value = true;
    try {
      const data = await authApi.guideAccount({
        name: form.name.trim(),
        email: form.email.trim(),
        phone_code: "+966",
        phone: nationalPhone(form.phone),
        password: form.password,
      });
      requestNumber.value = data.request_number;
      phase.value = "otp";
      rememberOtp();
      if (import.meta.client) startOtpTimer();
    } catch (e) {
      applyServerError(e, { phone_code: "phone" });
    } finally {
      pending.value = false;
    }
  } else if (phase.value === "profile") {
    if (!validateStep("profile")) return;
    pending.value = true;
    try {
      const state = await authApi.guideProfile({
        country_id: Number(form.country),
        city_id: Number(form.city),
        ...genderFields(),
        languages: form.langs,
        experience_range: form.exp,
        specialties: form.spec,
        coverage_city_ids: form.coverage.map(Number),
        bio: form.bio.trim() || undefined,
      });
      guideRegistration.set(state);
      phase.value = "docs";
      scrollTop();
    } catch (e) {
      applyServerError(e, PROFILE_ERROR_MAP);
    } finally {
      pending.value = false;
    }
  }
}

async function verifyOtp() {
  if (form.otp.length < 4 || pending.value) return;
  clearErrors();
  pending.value = true;
  try {
    const data = await authApi.verifyCode({ email: form.email.trim(), pin_code: form.otp });
    const { token, user } = authApi.normalizeSession(data);
    if (!token) {
      formError.value = t("auth.otp.err_code");
      form.otp = "";
      return;
    }
    await startSession(token, user);
    forgetOtp();
    phase.value = "profile";
    scrollTop();
  } catch (e) {
    applyServerError(e);
  } finally {
    pending.value = false;
  }
}

async function resend() {
  startOtpTimer();
  try {
    await authApi.resendCode({ email: form.email.trim() });
  } catch (e) {
    applyServerError(e);
    otpSeconds.value = 0;
  }
}

async function submit() {
  clearErrors();
  if (!validateStep("docs")) return;
  pending.value = true;
  try {
    const fd = new FormData();
    fd.append("license_number", form.license.trim());
    fd.append("license_expires_at", form.licenseExp);
    if (form.licenseFile) fd.append("license_file", form.licenseFile);
    fd.append("national_id_number", form.idNumber.replace(/\D/g, ""));
    if (form.photoFile) fd.append("photo", form.photoFile);
    fd.append("accept_terms", "1");
    fd.append("accept_privacy", "1");
    const data = await authApi.guideVerification(fd);
    guideRegistration.set(data);
    requestNumber.value = data.request_number ?? requestNumber.value;
    phase.value = "review";
    scrollTop();
  } catch (e) {
    applyServerError(e, DOCS_ERROR_MAP);
  } finally {
    pending.value = false;
  }
}

function editEmail() {
  forgetOtp();
  form.otp = "";
  phase.value = "account";
}

function goBack() {
  clearErrors();
  if (phase.value === "docs") phase.value = "profile";
  // Signed in: the account already exists, there is no step 1 to go back to.
  else if (phase.value === "profile" && isAuthenticated.value) return navigateTo(localePath("/profile"));
  else if (phase.value === "profile" || phase.value === "otp") phase.value = "account";
  scrollTop();
}
function scrollTop() {
  if (import.meta.client) window.scrollTo({ top: 0, behavior: "smooth" });
}
</script>
