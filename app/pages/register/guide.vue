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

      <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-[13px] font-semibold text-danger" role="alert">
        {{ formError }}
      </p>

      <!-- ── Email OTP ─────────────────────────────────────────────── -->
      <div v-if="phase === 'otp'" class="flex flex-col items-center gap-5 text-center">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-bold text-[#101828]">{{ t("auth.otp.title_email") }}</h1>
          <p class="text-sm text-[#6a7282]">{{ t("auth.otp.subtitle_email") }}</p>
          <p class="mt-1 flex items-center justify-center gap-2 text-sm font-semibold text-[#101828]">
            <span dir="ltr">{{ form.email }}</span>
            <button type="button" class="font-semibold text-accent underline" @click="phase = 'account'">
              {{ t("auth.otp.edit_email") }}
            </button>
          </p>
        </div>

        <AuthField :label="t('auth.otp.label')" class="w-full items-center">
          <AuthOtp v-model="form.otp" @complete="verifyOtp" />
        </AuthField>

        <p class="text-xs text-[#6a7282]">
          <button
            v-if="otpSeconds === 0"
            type="button"
            class="font-semibold text-primary hover:underline"
            @click="resend"
          >
            {{ t("auth.otp.resend") }}
          </button>
          <span v-else>{{ t("auth.otp.timer", { time: mmss }) }}</span>
        </p>

        <button
          type="button"
          class="w-full rounded-xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep disabled:bg-primary/40"
          :disabled="form.otp.length < 4 || pending"
          @click="verifyOtp"
        >
          {{ pending ? "…" : t("auth.otp.verify") }}
        </button>
      </div>

      <!-- ── Step 1 · Account ──────────────────────────────────────── -->
      <form v-else-if="phase === 'account'" class="flex flex-col gap-4" novalidate @submit.prevent="next">
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-[#101828]">{{ t("auth.guide.s1_title") }}</h1>
          <p class="text-sm text-[#6a7282]">{{ t("auth.guide.s1_subtitle") }}</p>
        </div>

        <!-- Nafath promo -->
        <div class="flex flex-col gap-2 rounded-xl bg-[#0b3b38] p-4 text-start text-white">
          <p class="text-sm font-bold">{{ t("auth.nafath_title") }}</p>
          <p class="text-xs text-white/75">{{ t("auth.nafath_sub") }}</p>
          <button type="button" class="mt-1 rounded-lg bg-white/15 py-2.5 text-sm font-bold text-white transition hover:bg-white/25">
            {{ t("auth.nafath_btn") }}
          </button>
        </div>

        <div class="flex items-center gap-2.5">
          <span class="h-px flex-1 bg-[#eaecf0]" />
          <span class="text-xs text-[#98a2b3]">{{ t("auth.or_data") }}</span>
          <span class="h-px flex-1 bg-[#eaecf0]" />
        </div>

        <AuthField :label="t('auth.guide.f_name')" required :error="errors.name">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.name" :placeholder="t('auth.guide.f_name_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_phone')" required :hint="t('auth.guide.f_phone_hint')" :error="errors.phone">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.phone" type="tel" placeholder="55 123 4567" :invalid="invalid">
              <template #prefix><span dir="ltr">🇸🇦 +966</span></template>
            </AuthInput>
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_email')" required :error="errors.email">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.email" type="email" :placeholder="t('auth.guide.f_email_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_password')" required :hint="t('auth.guide.f_password_hint')" :error="errors.password">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.password" type="password" :placeholder="t('auth.guide.f_password_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <button type="submit" class="w-full rounded-xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep disabled:opacity-60" :disabled="pending">
          {{ pending ? "…" : t("auth.next") }}
        </button>
        <p class="flex items-center justify-center gap-1.5 text-[13px]">
          <NuxtLink :to="localePath('/login')" class="font-bold text-primary hover:underline">{{ t("auth.signin_here") }}</NuxtLink>
          <span class="text-[#6a7282]">{{ t("auth.have_account") }}</span>
        </p>
        <AuthSaveLater />
      </form>

      <!-- ── Step 2 · Professional profile ─────────────────────────── -->
      <form v-else-if="phase === 'profile'" class="flex flex-col gap-5" novalidate @submit.prevent="next">
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-[#101828]">{{ t("auth.guide.s2_title") }}</h1>
          <p class="text-sm text-[#6a7282]">{{ t("auth.guide.s2_subtitle") }}</p>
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

        <AuthWizardActions :next-label="t('auth.next')" :loading="pending" @back="goBack" />
        <AuthSaveLater />
      </form>

      <!-- ── Step 3 · Verification ─────────────────────────────────── -->
      <form v-else class="flex flex-col gap-5" novalidate @submit.prevent="submit">
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-[#101828]">{{ t("auth.guide.s3_title") }}</h1>
          <p class="text-sm text-[#6a7282]">{{ t("auth.guide.s3_subtitle") }}</p>
        </div>

        <p class="flex items-center gap-2 rounded-xl bg-[#e8f7f6] p-3 text-xs text-[#0f766e]">
          <AppIcon :path="mdiLockOutline" :size="16" class="shrink-0" />{{ t("auth.guide.privacy_note") }}
        </p>

        <AuthField :label="t('auth.guide.f_license')" required :hint="t('auth.guide.f_license_hint')" :error="errors.license">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.license" :placeholder="t('auth.guide.f_license_ph')" dir="ltr" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_license_exp')" required :hint="t('auth.guide.f_license_exp_hint')" :error="errors.licenseExp">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.licenseExp" type="date" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_license_file')" required :error="errors.licenseFile">
          <AuthFileUpload v-model="form.licenseFile" accept=".pdf,.jpg,.jpeg,.png" />
        </AuthField>

        <AuthField :label="t('auth.guide.f_id')" required :error="errors.idNumber">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.idNumber" type="tel" :placeholder="t('auth.guide.f_id_ph')" dir="ltr" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.guide.f_photo')" required :error="errors.photoFile">
          <AuthFileUpload v-model="form.photoFile" accept=".jpg,.jpeg,.png" :formats="t('auth.guide.f_photo_formats')" />
        </AuthField>

        <AuthConsents v-model:terms="form.agreeTerms" v-model:privacy="form.agreePrivacy" :error="errors.consent" />

        <AuthWizardActions :next-label="t('auth.guide.submit')" :loading="pending" @back="goBack" />
        <AuthSaveLater />
      </form>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { mdiLockOutline } from "@mdi/js";
import type { Option } from "~/types";

definePageMeta({ layout: "auth" });

const { t, tm, rt } = useI18n();
const localePath = useLocalePath();
const authApi = useAuthApi();
const { setToken, setUser, isAuthenticated } = useAuth();

useHead({ title: () => `${t("auth.guide.s1_title")} | ${t("brand")}` });

type Phase = "account" | "otp" | "profile" | "docs" | "review";
// A signed-in user (e.g. back from "Sign in with Riadiat") already has an
// account: skip account creation + email code and start at the profile step.
const phase = ref<Phase>(isAuthenticated.value ? "profile" : "account");
const pending = ref(false);
const formError = ref<string | null>(null);
const requestNumber = ref<string | undefined>();

const steps = computed(() => arr("auth.guide.steps"));
const currentStep = computed(() => (phase.value === "docs" ? 3 : phase.value === "profile" ? 2 : 1));

function arr(key: string) {
  return (tm(key) as unknown[]).map((m) => rt(m as never));
}

const form = reactive({
  name: "", phone: "", email: "", password: "",
  city: "", country: "", langs: [] as string[], exp: "", spec: [] as string[], coverage: [] as string[], bio: "",
  license: "", licenseExp: "", licenseFile: null as File | null, idNumber: "", photoFile: null as File | null,
  agreeTerms: false, agreePrivacy: false, otp: "",
});
const errors = reactive<Record<string, string | undefined>>({});

const bioWords = computed(() => form.bio.trim().split(/\s+/).filter(Boolean).length);

// ── Profile-step option lists, loaded from the API (public endpoints). ──────
// Independent lookups: fetch in parallel instead of awaiting one after the other.
const [{ data: options }, { data: countryList }] = await Promise.all([
  useAsyncData("guide-options", () => authApi.guideOptions()),
  useAsyncData("countries", () => authApi.countries(), { default: () => [] }),
]);
const cityList = ref<{ id: number; name: string }[]>([]);

const langOptions = computed<Option[]>(() => options.value?.languages ?? []);
const expOptions = computed<Option[]>(() => options.value?.experience_ranges ?? []);
const specOptions = computed<Option[]>(() => options.value?.specialties ?? []);
const maxSpecialties = computed(() => options.value?.limits?.max_specialties ?? 3);
const countryOptions = computed<Option[]>(() =>
  (countryList.value ?? []).map((c) => ({ value: String(c.id), label: c.name }))
);
const cityOptions = computed<Option[]>(() =>
  cityList.value.map((c) => ({ value: String(c.id), label: c.name }))
);

// Cities depend on the chosen country; reset dependent selections on change.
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

function err(field: string, ok: boolean) {
  errors[field] = ok ? undefined : t("auth.required");
  return ok;
}
function hasErrors() {
  return Object.values(errors).some(Boolean);
}
function clearErrors() {
  for (const k of Object.keys(errors)) errors[k] = undefined;
  formError.value = null;
}
/** Surface a server error: field messages onto inputs, the rest as a banner. */
function applyServerError(e: unknown, map: Record<string, string> = {}) {
  const { message, fields } = parseAuthError(e);
  let banner = message;
  for (const [apiField, value] of Object.entries(fields)) {
    const local = map[apiField] ?? apiField;
    if (local in errors || map[apiField]) errors[local] = value;
    else banner = banner ?? value;
  }
  formError.value = banner ?? t("auth.err_generic");
}

async function next() {
  clearErrors();
  if (phase.value === "account") {
    err("name", !!form.name.trim());
    err("phone", form.phone.replace(/\D/g, "").length >= 9);
    err("email", /.+@.+\..+/.test(form.email));
    err("password", form.password.length >= 8);
    if (hasErrors()) return;
    pending.value = true;
    try {
      const data = await authApi.guideAccount({
        name: form.name,
        email: form.email,
        phone_code: "+966",
        phone: form.phone.replace(/\D/g, ""),
        password: form.password,
      });
      requestNumber.value = data.request_number;
      phase.value = "otp";
      if (import.meta.client) startOtpTimer();
    } catch (e) {
      applyServerError(e);
    } finally {
      pending.value = false;
    }
  } else if (phase.value === "profile") {
    err("country", !!form.country);
    err("city", !!form.city);
    err("langs", form.langs.length > 0);
    err("exp", !!form.exp);
    err("spec", form.spec.length > 0);
    err("coverage", form.coverage.length > 0);
    if (hasErrors()) return;
    pending.value = true;
    try {
      await authApi.guideProfile({
        country_id: Number(form.country),
        city_id: Number(form.city),
        languages: form.langs,
        experience_range: form.exp,
        specialties: form.spec,
        coverage_city_ids: form.coverage.map(Number),
        bio: form.bio.trim() || undefined,
      });
      phase.value = "docs";
      scrollTop();
    } catch (e) {
      applyServerError(e, {
        country_id: "country", city_id: "city", experience_range: "exp",
        specialties: "spec", coverage_city_ids: "coverage",
      });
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
    const data = await authApi.verifyCode({ email: form.email, pin_code: form.otp });
    const { token, user } = authApi.normalizeSession(data);
    if (!token) {
      formError.value = t("auth.otp.err_code");
      form.otp = "";
      return;
    }
    setToken(token);
    if (user) setUser(user);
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
    await authApi.resendCode({ email: form.email });
  } catch (e) {
    applyServerError(e);
  }
}

async function submit() {
  clearErrors();
  err("license", !!form.license.trim());
  err("licenseExp", !!form.licenseExp);
  err("licenseFile", !!form.licenseFile);
  err("idNumber", form.idNumber.replace(/\D/g, "").length >= 10);
  err("photoFile", !!form.photoFile);
  err("consent", form.agreeTerms && form.agreePrivacy);
  if (hasErrors()) return;
  pending.value = true;
  try {
    const fd = new FormData();
    fd.append("license_number", form.license);
    fd.append("license_expires_at", form.licenseExp);
    if (form.licenseFile) fd.append("license_file", form.licenseFile);
    fd.append("national_id_number", form.idNumber.replace(/\D/g, ""));
    if (form.photoFile) fd.append("photo", form.photoFile);
    fd.append("accept_terms", "1");
    fd.append("accept_privacy", "1");
    const data = await authApi.guideVerification(fd);
    requestNumber.value = data.request_number ?? requestNumber.value;
    phase.value = "review";
    scrollTop();
  } catch (e) {
    applyServerError(e, {
      license_number: "license", license_expires_at: "licenseExp",
      license_file: "licenseFile", national_id_number: "idNumber", photo: "photoFile",
    });
  } finally {
    pending.value = false;
  }
}

function goBack() {
  clearErrors();
  if (phase.value === "docs") phase.value = "profile";
  else if (phase.value === "profile" || phase.value === "otp") phase.value = "account";
  scrollTop();
}
function scrollTop() {
  if (import.meta.client) window.scrollTo({ top: 0, behavior: "smooth" });
}
</script>
