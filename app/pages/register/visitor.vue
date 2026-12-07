<template>
  <AuthShell variant="visitor" :back-to="localePath('/')">
    <div class="flex flex-col gap-5">
      <!-- No booking summary here: the app has no pending-booking state to
           read it from (checkout requires a signed-in user and keeps nothing
           between pages), and the old block was a hard-coded sample booking.
           Re-add it only once a real pending booking is persisted. -->

      <!-- The visitor sign-up endpoint doesn't exist yet (see useAuthApi →
           visitorSignupAvailable). Say so plainly rather than pretend a code
           was sent. -->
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
          class="w-full rounded-xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep disabled:bg-primary/40"
          :disabled="form.otp.length < 4 || pending"
          @click="verifyOtp"
        >
          {{ pending ? "…" : t("auth.otp.verify") }}
        </button>
      </div>

      <!-- ── Email + name ──────────────────────────────────────────── -->
      <template v-else>
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-[#101828] sm:text-[28px]">{{ t("auth.visitor.title") }}</h1>
          <p class="text-sm text-[#6a7282]">{{ t("auth.visitor.subtitle") }}</p>
        </div>

        <form class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
          <AuthField :label="t('auth.visitor.email')" :error="errors.email">
            <template #default="{ id, invalid }">
              <AuthInput
                :id="id"
                v-model="form.email"
                type="email"
                autocomplete="email"
                :placeholder="t('auth.visitor.email_ph')"
                :invalid="invalid"
              />
            </template>
          </AuthField>

          <AuthField :label="t('auth.visitor.name')" :error="errors.name">
            <template #default="{ id, invalid }">
              <AuthInput :id="id" v-model="form.name" :placeholder="t('auth.visitor.name_ph')" :invalid="invalid" />
            </template>
          </AuthField>

          <button
            type="submit"
            class="w-full rounded-xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep disabled:opacity-60"
            :disabled="pending || !signupAvailable"
          >
            {{ pending ? "…" : t("auth.visitor.submit") }}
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
const { setToken, setUser } = useAuth();

useHead({ title: () => `${t("auth.visitor.title")} | ${t("brand")}` });

const signupAvailable = authApi.visitorSignupAvailable;

const phase = ref<"form" | "otp">("form");
const pending = ref(false);
const formError = ref<string | null>(null);
const form = reactive({ email: "", name: "", otp: "" });
const errors = reactive<{ email?: string; name?: string }>({});
const resendError = ref<string | null>(null);

// The OTP step survives a reload: once a code was sent we keep the email, name
// and send time in a short-lived cookie (readable during SSR, so the first
// paint is already the OTP step). Cleared on success and on "edit email".
const OTP_COOLDOWN = 90;
type PendingSignup = { email: string; name: string; sentAt: number };
const pendingSignup = useCookie<PendingSignup | null>("visitor_signup", {
  maxAge: 15 * 60,
  sameSite: "lax",
  default: () => null,
});
if (signupAvailable && pendingSignup.value?.email) {
  form.email = pendingSignup.value.email;
  form.name = pendingSignup.value.name ?? "";
  phase.value = "otp";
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

// Resume the countdown from the persisted send time after a reload.
onMounted(() => {
  if (phase.value !== "otp" || !pendingSignup.value) return;
  const elapsed = (Date.now() - pendingSignup.value.sentAt) / 1000;
  startOtpTimer(OTP_COOLDOWN - elapsed);
});

function rememberSent() {
  pendingSignup.value = { email: email.value, name: form.name.trim(), sentAt: Date.now() };
}

function editEmail() {
  pendingSignup.value = null;
  resendError.value = null;
  form.otp = "";
  phase.value = "form";
}

const email = computed(() => form.email.trim());
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Name: 2–60 characters of letters in any script (Arabic, Latin, …) plus
// spaces, apostrophes, dots and hyphens. Anything markup-like (`<`, `>`, `/`,
// `=`, digits…) is refused. This is UX only — the backend must validate too —
// and the name is only ever rendered with text interpolation, never v-html.
const NAME_MIN = 2;
const NAME_MAX = 60;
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

async function onSubmit() {
  formError.value = null;
  errors.email = validateEmail(email.value);
  errors.name = validateName(form.name);
  if (errors.email || errors.name || pending.value) return;
  if (!signupAvailable) {
    formError.value = t("auth.visitor.unavailable");
    return;
  }

  pending.value = true;
  try {
    // Creates the visitor account (email + name, no password) and emails the
    // 4-digit code. Only advance once the backend confirms it was sent.
    await authApi.requestVisitorCode({ email: email.value, name: form.name.trim().replace(/\s+/g, " ") });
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
    const { status, message, fields } = parseAuthError(e);
    if (status === 429) {
      // Rate limit is about sending to this address: show it under the email.
      errors.email = t("auth.visitor.err_rate_limit");
      return;
    }
    if (fields.email || fields.name) {
      // e.g. duplicate email → errors.email from the backend.
      errors.email = fields.email;
      errors.name = fields.name;
      return;
    }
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
    pendingSignup.value = null;
    setToken(token);
    if (user) setUser(user);
    await navigateTo(localePath("/"));
  } catch (e) {
    const { message, fields } = parseAuthError(e);
    // Backend validation on the account fields sends the user back to the form
    // with the message under the right input.
    if (fields.email || fields.name) {
      errors.email = fields.email;
      errors.name = fields.name;
      editEmail();
      return;
    }
    formError.value = message ?? t("auth.otp.err_code");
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
