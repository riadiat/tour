<template>
  <AuthReview
    v-if="phase === 'review'"
    variant="company"
    :reference="requestNumber"
    :timeline="savedState?.timeline"
    :status-label="savedState?.status?.label"
    :rejection-reason="savedState?.status?.value === 'rejected' ? savedState?.rejection_reason : null"
    :edit-to="savedState?.status?.value === 'rejected' ? localePath({ path: '/register/company', query: { edit: '1' } }) : undefined"
  />

  <AuthShell
    v-else
    variant="company"
    wide
    :back-to="phase === 'admin' ? localePath('/') : undefined"
    :back-label="phase === 'admin' ? undefined : t('auth.back')"
    @back="goBack"
  >
    <div class="flex flex-col gap-6">
      <div class="flex flex-col items-center gap-3">
        <AuthRoleBadge :label="t('auth.company.badge')" tone="company" />
        <AuthStepper v-if="phase !== 'otp'" :steps="steps" :current="currentStep" class="w-full max-w-sm" />
      </div>

      <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-meta font-semibold text-danger-deep" role="alert">
        {{ formError }}
      </p>

      <!-- ── Email OTP ─────────────────────────────────────────────── -->
      <div v-if="phase === 'otp'" class="flex flex-col items-center gap-5 text-center">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-bold text-ink">{{ t("auth.otp.title_email") }}</h1>
          <p class="text-sm text-ink-muted">{{ t("auth.otp.subtitle_email") }}</p>
          <p class="mt-1 flex items-center justify-center gap-2 text-sm font-semibold text-ink">
            <span dir="ltr">{{ form.email }}</span>
            <button type="button" class="font-semibold text-primary-deep underline" @click="phase = 'admin'">
              {{ t("auth.otp.edit_email") }}
            </button>
          </p>
        </div>

        <AuthField :label="t('auth.otp.label')" class="w-full items-center">
          <AuthOtp v-model="form.otp" @complete="verifyOtp" />
        </AuthField>

        <p class="text-xs text-ink-muted">
          <button v-if="otpSeconds === 0" type="button" class="font-semibold text-primary-deep hover:underline" @click="resend">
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

      <!-- ── Step 1 · Admin details ────────────────────────────────── -->
      <form v-else-if="phase === 'admin'" class="flex flex-col gap-4" novalidate @submit.prevent="next">
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-ink">{{ t("auth.company.s1_title") }}</h1>
          <p class="text-sm text-ink-muted">{{ t("auth.company.s1_subtitle") }}</p>
        </div>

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

        <AuthField :label="t('auth.company.f_admin_name')" required :error="errors.adminName">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.adminName" :placeholder="t('auth.company.f_admin_name_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.company.f_role')" optional>
          <template #default="{ id }">
            <AuthInput :id="id" v-model="form.role" :placeholder="t('auth.company.f_role_ph')" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.company.f_phone')" required :hint="t('auth.company.f_phone_hint')" :error="errors.phone">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.phone" type="tel" placeholder="55 123 4567" :invalid="invalid">
              <template #prefix><span dir="ltr">🇸🇦 +966</span></template>
            </AuthInput>
          </template>
        </AuthField>

        <AuthField :label="t('auth.company.f_email')" required :error="errors.email">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.email" type="email" :placeholder="t('auth.company.f_email_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.company.f_password')" required :hint="t('auth.company.f_password_hint')" :error="errors.password">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.password" type="password" :placeholder="t('auth.company.f_password_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <button type="submit" class="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-fill py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover disabled:cursor-wait disabled:opacity-60" :disabled="pending" :aria-busy="pending || undefined">
          <AppSpinner v-if="pending" />
          {{ pending ? t("auth.creating_account") : t("auth.next") }}
        </button>
        <p class="flex items-center justify-center gap-1.5 text-meta">
          <NuxtLink :to="localePath('/login')" class="font-bold text-primary-deep hover:underline">{{ t("auth.signin_here") }}</NuxtLink>
          <span class="text-ink-muted">{{ t("auth.have_account") }}</span>
        </p>
        <AuthSaveLater />
      </form>

      <!-- ── Step 2 · Company details ──────────────────────────────── -->
      <form v-else-if="phase === 'company'" class="flex flex-col gap-5" novalidate @submit.prevent="next">
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-ink">{{ t("auth.company.s2_title") }}</h1>
          <p class="text-sm text-ink-muted">{{ t("auth.company.s2_subtitle") }}</p>
        </div>

        <AuthField :label="t('auth.company.f_legal_name')" required :error="errors.legalName">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.legalName" :placeholder="t('auth.company.f_legal_name_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.company.f_cr')" required :hint="t('auth.company.f_cr_hint')" :error="errors.cr">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.cr" type="tel" :placeholder="t('auth.company.f_cr_ph')" dir="ltr" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.company.f_field')" required :error="errors.field">
          <template #default="{ id, invalid }">
            <AuthSelect :id="id" v-model="form.field" :options="specializationOptions" :placeholder="t('auth.company.field_ph')" :invalid="invalid" />
          </template>
        </AuthField>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AuthField :label="t('auth.company.f_country')" required :error="errors.country">
            <template #default="{ id, invalid }">
              <AuthSelect :id="id" v-model="form.country" :options="countryOptions" :placeholder="t('auth.fields.country_ph')" :invalid="invalid" />
            </template>
          </AuthField>
          <AuthField :label="t('auth.company.f_city')" required :error="errors.city">
            <template #default="{ id, invalid }">
              <AuthSelect :id="id" v-model="form.city" :options="cityOptions" :placeholder="t('auth.fields.city_ph')" :invalid="invalid" />
            </template>
          </AuthField>
        </div>

        <AuthField :label="t('auth.company.f_guides_count')" required :error="errors.guidesCount">
          <AuthChips v-model="form.guidesCount" :options="guidesCountOptions" />
        </AuthField>

        <!-- ~120 cities: a searchable multi-select instead of a wall of chips. -->
        <AuthField :label="t('auth.company.f_destinations')" required :error="errors.destinations">
          <template #default="{ id, invalid }">
            <AuthMultiSelect
              :id="id"
              v-model="form.destinations"
              :options="cityOptions"
              :invalid="invalid"
              :placeholder="t(form.country ? 'auth.company.f_destinations_ph' : 'auth.company.f_destinations_country_first')"
              :selected-label="t('auth.company.f_destinations')"
            />
          </template>
        </AuthField>

        <AuthField :label="t('auth.company.f_services')" required :error="errors.services">
          <AuthChips v-model="form.services" :options="serviceOptions" multiple />
        </AuthField>

        <AuthField :label="t('auth.company.f_website')" optional>
          <template #default="{ id }">
            <AuthInput :id="id" v-model="form.website" type="url" :placeholder="t('auth.company.f_website_ph')" dir="ltr" />
          </template>
        </AuthField>

        <AuthWizardActions :next-label="t('auth.next')" :loading="pending" @back="goBack" />
        <AuthSaveLater />
      </form>

      <!-- ── Step 3 · Licenses & documents ─────────────────────────── -->
      <form v-else class="flex flex-col gap-5" novalidate @submit.prevent="submit">
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-ink">{{ t("auth.company.s3_title") }}</h1>
          <p class="text-sm text-ink-muted">{{ t("auth.company.s3_subtitle") }}</p>
        </div>

        <p class="flex items-center gap-2 rounded-xl bg-primary/10 p-3 text-xs text-primary-deep">
          <AppIcon :path="mdiLockOutline" :size="16" class="shrink-0" />{{ t("auth.company.privacy_note") }}
        </p>

        <AuthField :label="t('auth.company.f_license')" required :hint="t('auth.company.f_license_hint')" :error="errors.license">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.license" type="tel" :placeholder="t('auth.company.f_license_ph')" dir="ltr" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.company.f_license_exp')" required :hint="t('auth.company.f_license_exp_hint')" :error="errors.licenseExp">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.licenseExp" type="date" :invalid="invalid" />
          </template>
        </AuthField>

        <AuthField :label="t('auth.company.f_cr_file')" required :error="errors.crFile">
          <AuthFileUpload v-model="form.crFile" accept=".pdf,.jpg,.jpeg,.png" />
        </AuthField>

        <AuthField :label="t('auth.company.f_license_file')" required :error="errors.licenseFile">
          <AuthFileUpload v-model="form.licenseFile" accept=".pdf,.jpg,.jpeg,.png" />
        </AuthField>

        <AuthField :label="t('auth.company.f_logo')" optional>
          <AuthFileUpload v-model="form.logoFile" accept=".png,.jpg,.jpeg,.webp" :formats="t('auth.company.f_logo_formats')" />
        </AuthField>

        <AuthField :label="t('auth.company.f_tax')" optional :hint="t('auth.company.f_tax_hint')" :error="errors.tax">
          <template #default="{ id, invalid }">
            <AuthInput
              :id="id"
              v-model="form.tax"
              type="text"
              inputmode="numeric"
              maxlength="15"
              autocomplete="off"
              :placeholder="t('auth.company.f_tax_ph')"
              dir="ltr"
              :invalid="invalid"
            />
          </template>
        </AuthField>

        <AuthConsents v-model:terms="form.agreeTerms" v-model:privacy="form.agreePrivacy" :error="errors.consent" />

        <AuthWizardActions :next-label="t('auth.company.submit')" :loading="pending" @back="goBack" />
        <AuthSaveLater />
      </form>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { mdiLockOutline } from "@mdi/js";
import type { Option } from "~/types";

// Guests, or an account finishing its company application (see middleware/guest.ts).
definePageMeta({ layout: "auth", middleware: "guest", resumeApplication: "company" });

const { t, tm, rt } = useI18n();
const localePath = useLocalePath();
const authApi = useAuthApi();
const { startSession, isAuthenticated } = useAuth();

useHead({ title: () => `${t("auth.company.s1_title")} | ${t("brand")}` });

type Phase = "admin" | "otp" | "company" | "licenses" | "review";
// A signed-in user (e.g. back from "Sign in with Riadiat") already has an
// account: skip admin-account creation + email code and start at company details.
const phase = ref<Phase>(isAuthenticated.value ? "company" : "admin");
const pending = ref(false);
const formError = ref<string | null>(null);
const requestNumber = ref<string | undefined>();

// Back from /profile: a submitted application opens on its status timeline;
// `?edit=1` (from "عدّل وأعد الإرسال" on a rejected one) reopens step 2.
const route = useRoute();
const companyRegistration = useCompanyRegistration();
const savedState = companyRegistration.state;
if (isAuthenticated.value) {
  await companyRegistration.ready();
  const s = savedState.value;
  if (s) {
    requestNumber.value = s.request_number ?? requestNumber.value;
    const status = s.status?.value;
    const editing = route.query.edit === "1" && (s.is_editable || status === "rejected");
    if (status === "approved") await navigateTo(localePath("/company"), { replace: true });
    // Like the guide wizard, the step decides: `status` means submitted.
    else if (!editing && (s.current_step === "status" || status === "rejected")) phase.value = "review";
    else if (!editing && s.current_step === "licenses") phase.value = "licenses";
  }
}

const steps = computed(() => arr("auth.company.steps"));
const currentStep = computed(() => (phase.value === "licenses" ? 3 : phase.value === "company" ? 2 : 1));

function arr(key: string) {
  return (tm(key) as unknown[]).map((m) => rt(m as never));
}

const form = reactive({
  adminName: "", role: "", phone: "", email: "", password: "",
  legalName: "", cr: "", field: "", city: "", country: "",
  guidesCount: "", destinations: [] as string[], services: [] as string[], website: "",
  license: "", licenseExp: "", crFile: null as File | null, licenseFile: null as File | null,
  logoFile: null as File | null, tax: "", agreeTerms: false, agreePrivacy: false, otp: "",
});
const errors = reactive<Record<string, string | undefined>>({});

// ── Company-step option lists, loaded from the API (public endpoints). ──────
// Independent lookups: fetch in parallel instead of awaiting one after the other.
const [{ data: options }, { data: countryList }] = await Promise.all([
  useAsyncData("company-options", () => authApi.companyOptions()),
  useAsyncData("countries", () => authApi.countries(), { default: () => [] }),
]);
const cityList = ref<{ id: number; name: string }[]>([]);

const specializationOptions = computed<Option[]>(() => options.value?.specializations ?? []);
const guidesCountOptions = computed<Option[]>(() => options.value?.guides_count_ranges ?? []);
const serviceOptions = computed<Option[]>(() => options.value?.services ?? []);
const countryOptions = computed<Option[]>(() =>
  (countryList.value ?? []).map((c) => ({ value: String(c.id), label: c.name }))
);
const cityOptions = computed<Option[]>(() =>
  cityList.value.map((c) => ({ value: String(c.id), label: c.name }))
);

watch(() => form.country, async (country) => {
  form.city = "";
  form.destinations = [];
  cityList.value = [];
  if (!country) return;
  try {
    cityList.value = await authApi.cities(Number(country));
  } catch {
    cityList.value = [];
  }
});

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

// VAT number: digits only, at most 15 (the backend takes exactly 15 or none).
watch(
  () => form.tax,
  (v) => {
    const digits = v.replace(/\D/g, "").slice(0, 15);
    if (digits !== v) form.tax = digits;
  }
);

/** Scroll to the first field with an error and focus its input (else the top banner). */
async function revealFirstError() {
  if (!import.meta.client) return;
  await nextTick();
  const first = document.querySelector<HTMLElement>('[aria-invalid="true"], [data-field-error]');
  if (!first) return scrollTop();
  const field = first.matches("[data-field-error]") ? first.parentElement : first;
  field?.scrollIntoView({ behavior: "smooth", block: "center" });
  const input = first.matches("input, select, textarea")
    ? first
    : field?.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea, button");
  input?.focus({ preventScroll: true });
}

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
function applyServerError(e: unknown, map: Record<string, string> = {}) {
  const { message, fields } = parseAuthError(e);
  // A 422 shows under its fields; the top banner is only for what no field shows.
  let banner: string | null = null;
  let underField = false;
  for (const [apiField, value] of Object.entries(fields)) {
    const local = map[apiField] ?? apiField;
    if (local in errors || map[apiField]) {
      errors[local] = value;
      underField = true;
    } else banner = banner ?? value;
  }
  formError.value = banner ?? (underField ? null : message ?? t("auth.err_generic"));
  void revealFirstError();
}

async function next() {
  clearErrors();
  if (phase.value === "admin") {
    err("adminName", !!form.adminName.trim());
    err("phone", form.phone.replace(/\D/g, "").length >= 9);
    err("email", /.+@.+\..+/.test(form.email));
    err("password", form.password.length >= 8);
    if (hasErrors()) return revealFirstError();
    pending.value = true;
    try {
      const data = await authApi.companyAccount({
        name: form.adminName,
        job_title: form.role || undefined,
        email: form.email,
        phone_code: "+966",
        phone: form.phone.replace(/\D/g, ""),
        password: form.password,
      });
      requestNumber.value = data.request_number;
      phase.value = "otp";
      if (import.meta.client) startOtpTimer();
    } catch (e) {
      applyServerError(e, { name: "adminName" });
    } finally {
      pending.value = false;
    }
  } else if (phase.value === "company") {
    err("legalName", !!form.legalName.trim());
    err("cr", form.cr.replace(/\D/g, "").length >= 10);
    err("field", !!form.field);
    err("country", !!form.country);
    err("city", !!form.city);
    err("guidesCount", !!form.guidesCount);
    err("destinations", form.destinations.length > 0);
    err("services", form.services.length > 0);
    if (hasErrors()) return revealFirstError();
    pending.value = true;
    try {
      await authApi.companyDetails({
        trade_name: form.legalName,
        commercial_registration_number: form.cr.replace(/\D/g, ""),
        specialization: form.field,
        country_id: Number(form.country),
        city_id: Number(form.city),
        guides_count_range: form.guidesCount,
        destination_city_ids: form.destinations.map(Number),
        services: form.services,
        website: form.website || undefined,
      });
      phase.value = "licenses";
      scrollTop();
    } catch (e) {
      applyServerError(e, {
        trade_name: "legalName", commercial_registration_number: "cr",
        specialization: "field", country_id: "country", city_id: "city",
        guides_count_range: "guidesCount", destination_city_ids: "destinations",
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
    await startSession(token, user);
    phase.value = "company";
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
  err("crFile", !!form.crFile);
  err("licenseFile", !!form.licenseFile);
  err("consent", form.agreeTerms && form.agreePrivacy);
  errors.tax = form.tax && form.tax.length !== 15 ? t("auth.company.err_tax") : undefined;
  if (hasErrors()) return revealFirstError();
  pending.value = true;
  try {
    const fd = new FormData();
    fd.append("tourism_license_number", form.license);
    fd.append("license_expires_at", form.licenseExp);
    if (form.crFile) fd.append("commercial_registration_file", form.crFile);
    if (form.licenseFile) fd.append("activity_license_file", form.licenseFile);
    if (form.logoFile) fd.append("logo", form.logoFile);
    if (form.tax.trim()) fd.append("tax_number", form.tax.replace(/\D/g, ""));
    fd.append("accept_terms", "1");
    fd.append("accept_privacy", "1");
    const data = await authApi.companyLicenses(fd);
    requestNumber.value = data.request_number ?? requestNumber.value;
    phase.value = "review";
    companyRegistration.refresh();
    scrollTop();
  } catch (e) {
    applyServerError(e, {
      tourism_license_number: "license", license_expires_at: "licenseExp",
      commercial_registration_file: "crFile", activity_license_file: "licenseFile",
      logo: "logoFile", tax_number: "tax",
    });
  } finally {
    pending.value = false;
  }
}

function goBack() {
  clearErrors();
  if (phase.value === "licenses") phase.value = "company";
  else if (phase.value === "company" || phase.value === "otp") phase.value = "admin";
  scrollTop();
}
function scrollTop() {
  if (import.meta.client) window.scrollTo({ top: 0, behavior: "smooth" });
}
</script>
