<template>
  <AuthShell variant="visitor" :back-to="localePath('/')">
    <div class="flex flex-col gap-5">
      <!-- No booking summary here: the app has no pending-booking state to
           read it from (checkout requires a signed-in user and keeps nothing
           between pages), and the old block was a hard-coded sample booking.
           Re-add it only once a real pending booking is persisted. -->

      <!-- Shown only if visitor sign-up is switched off (useAuthApi →
           visitorSignupAvailable). -->
      <p
        v-if="!signupAvailable"
        class="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-[13px] font-semibold text-[#101828]"
        role="status"
      >
        {{ t("auth.visitor.unavailable") }}
      </p>

      <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-[13px] font-semibold text-danger" role="alert">
        {{ formError }}
      </p>

      <!-- ── Email OTP ─────────────────────────────────────────────── -->
      <div v-if="phase === 'otp' && signupAvailable" class="flex flex-col items-center gap-5 text-center">
        <div class="flex flex-col gap-1">
          <h1 class="text-[26px] font-bold text-[#101828] sm:text-[28px]">{{ t("auth.otp.title_email") }}</h1>
          <p class="text-sm text-[#6a7282]">{{ t("auth.otp.subtitle_email") }}</p>
          <p class="mt-1 flex items-center justify-center gap-2 text-sm font-semibold text-[#101828]">
            <span dir="ltr">{{ form.email.trim() }}</span>
            <button type="button" class="font-semibold text-accent underline" @click="editEmail">
              {{ t("auth.otp.edit_email") }}
            </button>
          </p>
        </div>

        <AuthField :label="t('auth.otp.label')" class="w-full items-center">
          <AuthOtp v-model="form.otp" @complete="verifyOtp" />
        </AuthField>

        <p v-if="resendError" class="text-xs font-semibold text-danger" role="alert">{{ resendError }}</p>
        <p class="text-xs text-[#6a7282]">
          <button v-if="otpSeconds === 0" type="button" class="font-semibold text-primary hover:underline" @click="resend">
            {{ t("auth.otp.resend") }}
          </button>
          <span v-else>{{ t("auth.otp.timer", { time: mmss }) }}</span>
        </p>

        <button
          type="button"
          class="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep disabled:bg-primary/40"
          :disabled="form.otp.length < 4 || pending"
          :aria-busy="pending || undefined"
          @click="verifyOtp"
        >
          <AppSpinner v-if="pending" />
          {{ pending ? t("auth.verifying") : t("auth.otp.verify") }}
        </button>
      </div>

      <!-- ── Email + name ──────────────────────────────────────────── -->
      <template v-else>
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-[#101828] sm:text-[28px]">{{ t("auth.visitor.title") }}</h1>
          <p class="text-sm text-[#6a7282]">{{ t("auth.visitor.subtitle") }}</p>
        </div>

        <form class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit" @focusout="onBlur">
          <AuthField :label="t('auth.visitor.email')" :error="errors.email">
            <template #default="{ id, invalid }">
              <AuthInput
                :id="id"
                v-model="form.email"
                data-field="email"
                type="email"
                autocomplete="email"
                :placeholder="t('auth.visitor.email_ph')"
                :invalid="invalid"
              />
            </template>
          </AuthField>

          <AuthField :label="t('auth.visitor.name')" :error="errors.name">
            <template #default="{ id, invalid }">
              <AuthInput :id="id" v-model="form.name" data-field="name" autocomplete="name" :placeholder="t('auth.visitor.name_ph')" :invalid="invalid" />
            </template>
          </AuthField>

          <AuthField :label="t('auth.guide.f_phone')" :error="errors.phone">
            <template #default="{ id, invalid }">
              <AuthInput :id="id" v-model="form.phone" data-field="phone" type="tel" autocomplete="tel-national" placeholder="55 123 4567" :invalid="invalid">
                <template #prefix><span dir="ltr">🇸🇦 +966</span></template>
              </AuthInput>
            </template>
          </AuthField>

          <AuthField :label="t('auth.guide.f_password')" :hint="t('auth.guide.f_password_hint')" :error="errors.password">
            <template #default="{ id, invalid }">
              <AuthInput :id="id" v-model="form.password" data-field="password" type="password" autocomplete="new-password" :placeholder="t('auth.guide.f_password_ph')" :invalid="invalid" />
            </template>
          </AuthField>

          <button
            type="submit"
            class="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep disabled:opacity-60"
            :disabled="pending || !signupAvailable"
            :aria-busy="pending || undefined"
          >
            <AppSpinner v-if="pending" />
            {{ pending ? t("auth.sending") : t("auth.visitor.submit") }}
          </button>
        </form>

        <!-- Divider -->
        <div class="flex items-center gap-2.5">
          <span class="h-px flex-1 bg-[#eaecf0]" />
          <span class="text-xs text-[#98a2b3]">{{ t("auth.visitor.or") }}</span>
          <span class="h-px flex-1 bg-[#eaecf0]" />
        </div>

        <!-- SSO -->
        <div class="grid grid-cols-3 gap-2.5">
          <button
            v-for="s in sso"
            :key="s.key"
            type="button"
            class="flex items-center justify-center gap-1.5 rounded-xl border border-[#d0d5dd] bg-white py-2.5 text-sm font-semibold text-[#344054] transition hover:border-primary/50"
          >
            <AppIcon v-if="s.icon" :path="s.icon" :size="18" />
            <span v-else>{{ s.glyph }}</span>
            {{ s.label }}
          </button>
        </div>

        <!-- Riadiat account -->
        <NuxtLink
          :to="localePath('/login')"
          class="flex w-full items-center justify-between rounded-xl border border-[#d0d5dd] bg-white px-4 py-3 text-start transition hover:border-primary/50"
        >
          <AppIcon :path="mdiChevronLeft" :size="18" class="shrink-0 text-[#98a2b3] ltr:-scale-x-100" />
          <span class="flex items-center gap-2.5">
            <span class="flex flex-col items-start">
              <span class="text-sm font-bold text-[#101828]">{{ t("auth.visitor.riadiat_q") }}</span>
              <span class="text-xs text-[#6a7282]">{{ t("auth.visitor.riadiat_sub") }}</span>
            </span>
            <span class="text-lg leading-none">✦</span>
          </span>
        </NuxtLink>

        <!-- Helper notes -->
        <div class="flex flex-col gap-1.5 rounded-xl bg-[#f9fafb] p-4 text-[12px] text-[#475467]">
          <p v-for="(n, i) in notes" :key="i" class="flex items-center gap-1.5">
            <AppIcon :path="mdiCheck" :size="14" class="shrink-0 text-primary" />{{ n }}
          </p>
          <p class="mt-1 text-[#98a2b3]">{{ t("auth.visitor.note_terms") }}</p>
        </div>
      </template>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiCheck, mdiApple } from "@mdi/js";

definePageMeta({ layout: "auth" });

const { t, tm, rt } = useI18n();
const localePath = useLocalePath();
const authApi = useAuthApi();
const { startSession } = useAuth();

useHead({ title: () => `${t("auth.visitor.title")} | ${t("brand")}` });

const signupAvailable = authApi.visitorSignupAvailable;

const phase = ref<"form" | "otp">("form");
const pending = ref(false);
const formError = ref<string | null>(null);
const form = reactive({ email: "", name: "", phone: "", password: "", otp: "" });
type Field = "email" | "name" | "phone" | "password";
const errors = reactive<Partial<Record<Field, string>>>({});
const resendError = ref<string | null>(null);

// The OTP step survives a reload: once a code was sent we keep the email, name
// and send time in sessionStorage (tab-scoped, never sent to any server) and
// restore them on mount. Cleared on success and on "edit email"; stale after
// 15 minutes (the code has expired by then anyway).
const OTP_COOLDOWN = 90;
const PENDING_KEY = "visitor_signup";
const PENDING_TTL_MS = 15 * 60 * 1000;
type PendingSignup = { email: string; name: string; sentAt: number };
let pendingSignup: PendingSignup | null = null;
function savePending(value: PendingSignup | null) {
  pendingSignup = value;
  if (!import.meta.client) return;
  if (value) sessionStorage.setItem(PENDING_KEY, JSON.stringify(value));
  else sessionStorage.removeItem(PENDING_KEY);
}
function loadPending(): PendingSignup | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? "null") as PendingSignup | null;
    if (v?.email && Date.now() - v.sentAt < PENDING_TTL_MS) return v;
  } catch {
    // corrupt entry: fall through and drop it
  }
  sessionStorage.removeItem(PENDING_KEY);
  return null;
}

const sso = [
  { key: "apple", label: "Apple", icon: mdiApple, glyph: "" },
  { key: "google", label: "Google", icon: null, glyph: "G" },
  { key: "nafath", label: "نفاذ", icon: null, glyph: "🇸🇦" },
] as const;

const notes = computed(() => (tm("auth.visitor.notes") as unknown[]).map((m) => rt(m as never)));

// OTP countdown (client-only).
const otpSeconds = ref(OTP_COOLDOWN);
let otpTimer: ReturnType<typeof setInterval> | undefined;
const mmss = computed(() => {
  const m = Math.floor(otpSeconds.value / 60);
  const s = otpSeconds.value % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
});
function startOtpTimer(seconds = OTP_COOLDOWN) {
  otpSeconds.value = Math.max(0, Math.round(seconds));
  if (otpTimer) clearInterval(otpTimer);
  if (otpSeconds.value === 0) return;
  otpTimer = setInterval(() => {
    if (otpSeconds.value > 0) otpSeconds.value--;
    else if (otpTimer) clearInterval(otpTimer);
  }, 1000);
}
onBeforeUnmount(() => otpTimer && clearInterval(otpTimer));

// Restore a pending code step (and its countdown) after a reload.
onMounted(() => {
  if (!signupAvailable) return;
  pendingSignup = loadPending();
  if (!pendingSignup) return;
  form.email = pendingSignup.email;
  form.name = pendingSignup.name ?? "";
  phase.value = "otp";
  startOtpTimer(OTP_COOLDOWN - (Date.now() - pendingSignup.sentAt) / 1000);
});

function rememberSent() {
  savePending({ email: email.value, name: form.name.trim(), sentAt: Date.now() });
}

function editEmail() {
  savePending(null);
  resendError.value = null;
  form.otp = "";
  phase.value = "form";
}

const email = computed(() => form.email.trim());
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Name: 2–50 characters of letters (Arabic, Latin, …) plus spaces,
// apostrophes, dots and hyphens — the same rule the API applies (QA reply §14).
// Anything markup-like (`<`, `>`, `/`, `=`, digits…) is refused. The name is
// only ever rendered with text interpolation, never v-html.
const NAME_MIN = 2;
const NAME_MAX = 50;
const NAME_RE = /^[\p{L}\p{M}]+(?:[\s'.\-]+[\p{L}\p{M}]+)*\.?$/u;

function validateName(raw: string): string | undefined {
  const name = raw.trim().replace(/\s+/g, " ");
  if (!name) return t("auth.required");
  if (name.length < NAME_MIN) return t("auth.visitor.err_name_min", { min: NAME_MIN });
  if (name.length > NAME_MAX) return t("auth.visitor.err_name_max", { max: NAME_MAX });
  if (!NAME_RE.test(name)) return t("auth.visitor.err_name_chars");
  return undefined;
}

function validateEmail(value: string): string | undefined {
  if (!value) return t("auth.required");
  return EMAIL_RE.test(value) ? undefined : t("auth.login.err_email");
}

/** Saudi national number: drop +966 / 00966 / a leading 0 → `5XXXXXXXX`. */
function nationalPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00966")) d = d.slice(5);
  else if (d.startsWith("966") && d.length > 9) d = d.slice(3);
  return d.replace(/^0+/, "");
}

function validatePhone(raw: string): string | undefined {
  if (!raw.trim()) return t("auth.required");
  return /^5\d{8}$/.test(nationalPhone(raw)) ? undefined : t("auth.err_phone");
}

function validatePassword(value: string): string | undefined {
  if (!value) return t("auth.required");
  const ok = value.length >= 8 && /\d/.test(value) && /[A-Z]/.test(value) && /[a-z]/.test(value);
  return ok ? undefined : t("auth.err_password");
}

const VALIDATORS: Record<Field, () => string | undefined> = {
  email: () => validateEmail(email.value),
  name: () => validateName(form.name),
  phone: () => validatePhone(form.phone),
  password: () => validatePassword(form.password),
};

// Once a field has been submitted or blurred with a value, re-validate it on
// every change so its error clears as soon as it's valid (no stale "required").
const touched = new Set<Field>();
watch(
  () => [email.value, form.name, form.phone, form.password],
  () => {
    for (const f of touched) errors[f] = VALIDATORS[f]();
  }
);
function onBlur(e: FocusEvent) {
  const field = (e.target as HTMLElement | null)?.dataset?.field as Field | undefined;
  if (!field || !(field in VALIDATORS)) return;
  const value = field === "email" ? email.value : form[field].trim();
  if (touched.has(field) || value) {
    touched.add(field);
    errors[field] = VALIDATORS[field]();
  }
}

/** Put the API's `errors.<field>[0]` under the matching input. True if any. */
function applyFieldErrors(fields: Record<string, string>): boolean {
  let any = false;
  for (const f of Object.keys(VALIDATORS) as Field[]) {
    const msg = fields[f] ?? (f === "phone" ? fields.phone_code : undefined) ?? (f === "password" ? fields.password_confirmation : undefined);
    if (msg) {
      errors[f] = msg;
      any = true;
    }
  }
  return any;
}

async function onSubmit() {
  formError.value = null;
  for (const f of Object.keys(VALIDATORS) as Field[]) {
    touched.add(f);
    errors[f] = VALIDATORS[f]();
  }
  if (Object.values(errors).some(Boolean) || pending.value) return;
  if (!signupAvailable) {
    formError.value = t("auth.visitor.unavailable");
    return;
  }

  pending.value = true;
  try {
    // Creates the visitor account (POST user/auth/register, user_type=1) and
    // emails the 4-digit code. Only advance once the backend accepts it.
    await authApi.registerVisitor({
      email: email.value,
      name: form.name.trim().replace(/\s+/g, " "),
      phone: nationalPhone(form.phone),
      password: form.password,
    });
    form.otp = "";
    resendError.value = null;
    rememberSent();
    phase.value = "otp";
    if (import.meta.client) startOtpTimer();
  } catch (e) {
    if (e instanceof VisitorSignupUnavailableError) {
      formError.value = t("auth.visitor.unavailable");
      return;
    }
    const throttled = rateLimitMessage(e, t);
    if (throttled) {
      formError.value = throttled;
      return;
    }
    const { message, fields } = parseAuthError(e);
    // e.g. duplicate email, or a phone that doesn't match the country pattern.
    if (applyFieldErrors(fields)) return;
    formError.value = message ?? t("auth.visitor.err_send");
  } finally {
    pending.value = false;
  }
}

async function verifyOtp() {
  if (form.otp.length < 4 || pending.value) return;
  formError.value = null;
  pending.value = true;
  try {
    const data = await authApi.verifyCode({
      email: email.value,
      pin_code: form.otp,
    });
    const { token, user } = authApi.normalizeSession(data);
    if (!token) {
      formError.value = t("auth.otp.err_code");
      form.otp = "";
      return;
    }
    savePending(null);
    await startSession(token, user);
    await navigateTo(localePath("/"));
  } catch (e) {
    const throttled = rateLimitMessage(e, t);
    if (throttled) {
      formError.value = throttled;
      return;
    }
    const { message, fields } = parseAuthError(e);
    // Backend validation on the account fields sends the user back to the form
    // with the message under the right input.
    if (fields.email || fields.name) {
      applyFieldErrors(fields);
      editEmail();
      return;
    }
    formError.value = fields.pin_code ?? message ?? t("auth.otp.err_code");
  } finally {
    pending.value = false;
  }
}

async function resend() {
  resendError.value = null;
  // Start the cooldown now so a double click can't send twice; undo it below
  // if the request fails.
  startOtpTimer();
  try {
    await authApi.resendCode({ email: email.value });
    rememberSent();
  } catch (e) {
    const { status, message } = parseAuthError(e);
    if (status === 429) {
      resendError.value = t("auth.visitor.err_rate_limit");
      startOtpTimer(retryAfterSeconds(e) ?? OTP_COOLDOWN);
      return;
    }
    resendError.value = message ?? t("auth.otp.err_resend");
    startOtpTimer(0);
  }
}
</script>
