<template>
  <AuthShell variant="login" :back-to="localePath('/')">
    <div class="flex flex-col gap-5">
      <!-- Heading -->
      <div class="flex flex-col items-center gap-1.5 text-center">
        <h1 class="text-[28px] font-bold text-ink sm:text-[30px]">{{ t("auth.login.title") }}</h1>
        <p class="text-sm text-ink-muted">{{ t("auth.login.subtitle") }}</p>
      </div>

      <!-- Sign-in method shortcuts -->
      <div class="flex flex-col gap-3">
        <button
          v-for="m in methods"
          :key="m.key"
          type="button"
          class="flex w-full items-center justify-between rounded-xl px-4 py-3 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
          :class="m.primary
            ? 'bg-primary-darkest text-white hover:bg-primary-darkest/90'
            : m.mode === mode
              ? 'border border-primary-fill bg-primary/5 ring-1 ring-primary-fill'
              : 'border border-ink-line bg-white hover:border-primary/60'"
          :aria-pressed="m.mode ? m.mode === mode : undefined"
          :disabled="m.key === 'nafath' && nafathPending"
          :aria-busy="(m.key === 'nafath' && nafathPending) || undefined"
          @click="selectMethod(m.key)"
        >
          <span class="flex items-center gap-2.5">
            <span class="text-lg leading-none">{{ m.emoji }}</span>
            <span class="flex flex-col items-start text-start">
              <span class="text-ui font-bold" :class="m.primary ? 'text-white' : 'text-ink'">
                {{ t(m.title) }}
              </span>
              <span class="text-xs" :class="m.primary ? 'text-white/80' : 'text-ink-muted'">
                {{ t(m.sub) }}
              </span>
            </span>
          </span>
          <AppIcon
            :path="mdiChevronLeft"
            :size="18"
            class="shrink-0 ltr:-scale-x-100"
            :class="m.primary ? 'text-white/80' : 'text-ink-muted'"
          />
        </button>
      </div>

      <!-- Nafath could not start (API refused or unreachable). -->
      <p
        v-if="notice"
        class="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-meta font-semibold text-ink"
        role="status"
      >
        {{ notice }}
      </p>

      <!-- Divider -->
      <div class="flex items-center gap-2.5">
        <span class="h-px flex-1 bg-ink-divider" />
        <span class="text-xs text-ink-muted">
          {{ mode === "otp" ? t("auth.login.or_email_code") : t("auth.login.or_email") }}
        </span>
        <span class="h-px flex-1 bg-ink-divider" />
      </div>

      <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-meta font-semibold text-danger-deep" role="alert">
        {{ formError }}
      </p>

      <!-- ── Email code: 1 · email ─────────────────────────────────── -->
      <form
        v-if="mode === 'otp' && otpStep === 'email'"
        class="flex flex-col gap-4"
        novalidate
        @submit.prevent="onSendCode"
      >
        <AuthField :label="t('auth.login.email')" :error="errors.email">
          <template #default="{ id, invalid }">
            <AuthInput
              :id="id"
              v-model="form.email"
              type="email"
              :placeholder="t('auth.login.email_ph')"
              autocomplete="email"
              :invalid="invalid"
            />
          </template>
        </AuthField>
        <button type="submit" :class="primaryBtn" :disabled="pending" :aria-busy="pending || undefined">
          <AppSpinner v-if="pending" />
          {{ pending ? t("auth.sending") : t("auth.login.send_code") }}
        </button>
      </form>

      <!-- ── Email code: 2 · code ──────────────────────────────────── -->
      <div v-else-if="mode === 'otp'" class="flex flex-col items-center gap-5 text-center">
        <p class="text-sm text-ink-muted">
          {{ t("auth.otp.subtitle_email") }}
          <span class="mt-1 flex items-center justify-center gap-2 font-semibold text-ink">
            <span dir="ltr">{{ email }}</span>
            <button type="button" class="font-semibold text-primary-deep underline" @click="editOtpEmail">
              {{ t("auth.otp.edit_email") }}
            </button>
          </span>
        </p>

        <AuthField :label="t('auth.otp.label')" :error="errors.code" class="w-full items-center">
          <AuthOtp v-model="form.code" @complete="onVerifyCode" />
        </AuthField>

        <p class="text-xs text-ink-muted">
          <button
            v-if="otpSeconds === 0"
            type="button"
            class="font-semibold text-primary-deep hover:underline"
            :disabled="pending"
            @click="onResend"
          >
            {{ t("auth.otp.resend") }}
          </button>
          <span v-else>{{ t("auth.otp.timer", { time: mmss }) }}</span>
        </p>

        <button type="button" :class="primaryBtn" :disabled="form.code.length < 4 || pending" :aria-busy="pending || undefined" @click="onVerifyCode">
          <AppSpinner v-if="pending" />
          {{ pending ? t("auth.verifying") : t("auth.otp.verify") }}
        </button>
      </div>

      <!-- ── Email + password (Riadiat account) ────────────────────── -->
      <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
        <AuthField :label="t('auth.login.email')" :error="errors.email">
          <template #default="{ id, invalid }">
            <AuthInput
              :id="id"
              ref="emailInput"
              v-model="form.email"
              type="email"
              :placeholder="t('auth.login.email_ph')"
              autocomplete="email"
              :invalid="invalid"
            />
          </template>
        </AuthField>

        <AuthField :label="t('auth.login.password')" :error="errors.password">
          <template #default="{ id, invalid }">
            <AuthInput
              :id="id"
              v-model="form.password"
              type="password"
              autocomplete="current-password"
              :invalid="invalid"
            />
          </template>
        </AuthField>

        <div class="flex items-center justify-between">
          <label class="flex cursor-pointer items-center gap-2 text-meta text-ink-body">
            <input v-model="form.remember" type="checkbox" class="peer sr-only" />
            <span
              class="flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border border-ink-line text-white transition peer-checked:border-primary-fill peer-checked:bg-primary-fill"
            >
              <AppIcon v-show="form.remember" :path="mdiCheck" :size="12" />
            </span>
            {{ t("auth.login.remember") }}
          </label>
          <NuxtLink :to="localePath('/forgot-password')" class="text-meta font-semibold text-primary-deep hover:underline">
            {{ t("auth.login.forgot") }}
          </NuxtLink>
        </div>

        <button type="submit" :class="primaryBtn" :disabled="pending" :aria-busy="pending || undefined">
          <AppSpinner v-if="pending" />
          {{ pending ? t("auth.signing_in") : t("auth.login.submit") }}
        </button>
      </form>

      <p class="flex items-center justify-center gap-1.5 text-meta">
        <NuxtLink :to="localePath('/register')" class="font-bold text-primary-deep hover:underline">
          {{ t("auth.login.signup_now") }}
        </NuxtLink>
        <span class="text-ink-muted">{{ t("auth.login.no_account") }}</span>
      </p>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiCheck } from "@mdi/js";

definePageMeta({ layout: "auth" });

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const { startSession, user: account } = useAuth();

// Where to go after signing in: the page the auth middleware bounced the user
// from (`?redirect=/company/...`). Only same-site paths are honoured — never a
// protocol-relative (`//evil`) or absolute URL — so it can't be an open redirect.
// Without one (empty here), the account's own home: guide → /guide,
// company → /company, visitor → / (see `signInHome`).
const redirectTarget = computed(() => {
  const raw = route.query.redirect;
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "";
  }
  return value;
});
const authApi = useAuthApi();
const guideRegistration = useGuideRegistration();

useHead({ title: () => `${t("auth.login.title")} | ${t("brand")}` });

const primaryBtn =
  "flex w-full items-center justify-center gap-2 rounded-xl bg-primary-fill py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill disabled:cursor-wait disabled:opacity-60";

// The three sign-in shortcuts. `mode` is the form each one opens below the
// divider: the email-code flow, or the email + password form (a Riadiat
// account is the same account, so it signs in there). Nafath leaves for the
// Nafath site and comes back on /auth/nafath/callback (useNafath).
type Mode = "password" | "otp";
type MethodKey = "nafath" | "otp" | "riadiat";
const methods: { key: MethodKey; title: string; sub: string; emoji: string; primary: boolean; mode?: Mode }[] = [
  { key: "nafath", title: "auth.login.m_nafath_t", sub: "auth.login.m_nafath_s", emoji: "🇸🇦", primary: true },
  { key: "otp", title: "auth.login.m_otp_t", sub: "auth.login.m_otp_s", emoji: "✉️", primary: false, mode: "otp" },
  { key: "riadiat", title: "auth.login.m_riadiat_t", sub: "auth.login.m_riadiat_s", emoji: "✦", primary: false, mode: "password" },
];

// `?method=otp` opens the email-code form; `riadiat` (or nothing) the password form.
const mode = ref<Mode>(route.query.method === "otp" ? "otp" : "password");
const otpStep = ref<"email" | "code">("email");
const notice = ref<string | null>(null);
const emailInput = ref<{ $el?: HTMLElement } | null>(null);

const form = reactive({ email: "", password: "", code: "", remember: true });
const errors = reactive<{ email?: string; password?: string; code?: string }>({});
const pending = ref(false);
const formError = ref<string | null>(null);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const email = computed(() => form.email.trim());

function resetMessages() {
  formError.value = null;
  notice.value = null;
  errors.email = errors.password = errors.code = undefined;
}

function selectMethod(key: MethodKey) {
  resetMessages();
  // Leaving (or restarting) the code step: a reload must not bring it back.
  if (key !== "nafath") pendingCode.clear();
  if (key === "nafath") {
    void startNafath();
    return;
  }
  if (key === "otp") {
    mode.value = "otp";
    otpStep.value = "email";
    return;
  }
  mode.value = "password";
  nextTick(() => emailInput.value?.$el?.querySelector("input")?.focus());
}

const nafath = useNafath();
const nafathPending = ref(false);

/** POST user/auth/nafath/web/session, then off to Nafath's page. */
async function startNafath() {
  if (nafathPending.value) return;
  nafathPending.value = true;
  try {
    await nafath.start(redirectTarget.value);
    // The browser is leaving: keep the button busy.
  } catch (err) {
    nafathPending.value = false;
    notice.value = rateLimitMessage(err, t) ?? parseAuthError(err).message ?? t("auth.login.nafath_error");
  }
}

/** Store the session and leave the page; false when the response had no token. */
async function finishSignIn(data: Parameters<typeof authApi.normalizeSession>[0]) {
  const { token, user } = authApi.normalizeSession(data);
  if (!token) return false;
  await startSession(token, user);
  pendingCode.clear();
  await navigateTo(
    (await unfinishedGuideTarget()) ?? (redirectTarget.value || localePath(signInHome(account.value?.type)))
  );
  return true;
}

/**
 * A guide who started the application but didn't finish it (step 2 or 3
 * missing) is sent back to it, unless the login was for a specific page
 * (`?redirect=`). Best-effort: any failure falls back to the normal target.
 */
async function unfinishedGuideTarget(): Promise<string | null> {
  if (route.query.redirect) return null;
  try {
    // Cached: the /register/guide middleware and page reuse this response.
    const state = await guideRegistration.load();
    if (state?.started && state.status?.value !== "approved" &&
        (state.current_step === "profile" || state.current_step === "verification")) {
      return localePath("/register/guide");
    }
  } catch {
    // Not a guide applicant, or the API is unavailable: carry on.
  }
  return null;
}

// Resend countdown for the email-code flow (client-only).
const OTP_COOLDOWN = 90;
const otpSeconds = ref(0);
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

// The code step survives a reload: { email, step, sentAt } in sessionStorage,
// restored here with the countdown still counting from the real send time.
const pendingCode = usePendingCodeStep<"code">("login");
onMounted(() => {
  const saved = pendingCode.load();
  if (!saved) return;
  mode.value = "otp";
  otpStep.value = "code";
  form.email = saved.email;
  startOtpTimer(pendingCode.remaining(saved.sentAt, OTP_COOLDOWN));
});

/** "تعديل البريد": back to the email field, forgetting the pending code. */
function editOtpEmail() {
  pendingCode.clear();
  resetMessages();
  form.code = "";
  otpStep.value = "email";
}

/**
 * Email the sign-in code: `POST user/auth/login-code` (any active account,
 * never creates one); see `useAuthApi().requestLoginCode`.
 */
async function sendLoginCode() {
  const sent = await authApi.requestLoginCode(email.value);
  pendingCode.save(email.value, "code", { ttl: sent?.expires_in });
}

async function onSendCode() {
  resetMessages();
  errors.email = EMAIL_RE.test(email.value) ? undefined : t("auth.login.err_email");
  if (errors.email) return;
  pending.value = true;
  try {
    await sendLoginCode();
    form.code = "";
    otpStep.value = "code";
    startOtpTimer();
  } catch (err) {
    const { message, fields } = parseAuthError(err);
    errors.email = fields.email;
    formError.value = errors.email ? null : (rateLimitMessage(err, t) ?? message ?? t("auth.err_generic"));
  } finally {
    pending.value = false;
  }
}

async function onResend() {
  errors.code = undefined;
  try {
    await sendLoginCode();
    startOtpTimer();
  } catch (err) {
    formError.value = rateLimitMessage(err, t) ?? parseAuthError(err).message ?? t("auth.err_generic");
  }
}

async function onVerifyCode() {
  if (form.code.length < 4 || pending.value) return;
  resetMessages();
  pending.value = true;
  try {
    const data = await authApi.verifyCode({ email: email.value, pin_code: form.code });
    if (!(await finishSignIn(data))) {
      errors.code = t("auth.otp.err_code");
      form.code = "";
    }
  } catch (err) {
    const throttled = rateLimitMessage(err, t);
    if (throttled) {
      formError.value = throttled;
      return;
    }
    const { message, fields } = parseAuthError(err);
    errors.code = fields.pin_code ?? message ?? t("auth.otp.err_code");
  } finally {
    pending.value = false;
  }
}

async function onSubmit() {
  resetMessages();
  errors.email = EMAIL_RE.test(email.value) ? undefined : t("auth.login.err_email");
  errors.password = form.password ? undefined : t("auth.login.err_password");
  if (errors.email || errors.password) return;

  pending.value = true;
  try {
    const data = await authApi.login({ email: email.value, password: form.password });
    if (!(await finishSignIn(data))) formError.value = t("auth.err_generic");
  } catch (err) {
    // 401 → one generic "email or password is incorrect" for both unknown
    // email and wrong password (no enumeration); 429 → localized retry hint.
    const { message, fields } = parseAuthError(err);
    errors.email = fields.email ?? errors.email;
    errors.password = fields.password ?? errors.password;
    formError.value = rateLimitMessage(err, t) ?? message ?? t("auth.err_credentials");
  } finally {
    pending.value = false;
  }
}
</script>
