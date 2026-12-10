<template>
  <AuthShell variant="login" :back-to="localePath('/login')">
    <div class="flex flex-col gap-5">
      <div class="flex flex-col items-center gap-1.5 text-center">
        <h1 class="text-[26px] font-bold text-ink sm:text-[28px]">{{ t(`auth.forgot.${step}.title`) }}</h1>
        <p class="text-sm text-ink-muted">
          {{ t(`auth.forgot.${step}.subtitle`) }}
          <span v-if="step === 'code'" dir="ltr" class="font-semibold text-ink">{{ email }}</span>
        </p>
      </div>

      <!-- Same generic answer whether or not the email is registered: the
           code step always follows (no account enumeration). -->
      <p
        v-if="step === 'code' && notice"
        class="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-meta font-semibold text-ink"
        role="status"
      >
        {{ notice }}
      </p>

      <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-meta font-semibold text-danger-deep" role="alert">
        {{ formError }}
      </p>

      <!-- 1 · Email -->
      <form v-if="step === 'request'" class="flex flex-col gap-4" novalidate @submit.prevent="onRequest">
        <AuthField :label="t('auth.login.email')" :error="errors.email">
          <template #default="{ id, invalid }">
            <AuthInput
              :id="id"
              v-model="form.email"
              type="email"
              autocomplete="email"
              :placeholder="t('auth.login.email_ph')"
              :invalid="invalid"
            />
          </template>
        </AuthField>
        <button type="submit" :class="primaryBtn" :disabled="pending">
          {{ pending ? "…" : t("auth.forgot.request.submit") }}
        </button>
      </form>

      <!-- 2 · Code -->
      <div v-else-if="step === 'code'" class="flex flex-col items-center gap-5 text-center">
        <AuthField :label="t('auth.otp.label')" :error="errors.code" class="w-full items-center">
          <AuthOtp v-model="form.code" @complete="onVerify" />
        </AuthField>
        <p class="text-xs text-ink-muted">
          <button type="button" class="font-semibold text-primary-deep hover:underline" :disabled="pending" @click="onResend">
            {{ t("auth.otp.resend") }}
          </button>
          ·
          <button type="button" class="font-semibold text-primary-deep underline" @click="editEmail">
            {{ t("auth.otp.edit_email") }}
          </button>
        </p>
        <button type="button" :class="primaryBtn" :disabled="form.code.length < 4 || pending" @click="onVerify">
          {{ pending ? "…" : t("auth.otp.verify") }}
        </button>
      </div>

      <!-- 3 · New password -->
      <form v-else-if="step === 'reset'" class="flex flex-col gap-4" novalidate @submit.prevent="onReset">
        <AuthField :label="t('auth.forgot.reset.password')" :hint="t('auth.forgot.reset.password_hint')" :error="errors.password">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.password" type="password" autocomplete="new-password" :invalid="invalid" />
          </template>
        </AuthField>
        <AuthField :label="t('auth.forgot.reset.confirm')" :error="errors.confirm">
          <template #default="{ id, invalid }">
            <AuthInput :id="id" v-model="form.confirm" type="password" autocomplete="new-password" :invalid="invalid" />
          </template>
        </AuthField>
        <button type="submit" :class="primaryBtn" :disabled="pending">
          {{ pending ? "…" : t("auth.forgot.reset.submit") }}
        </button>
      </form>

      <!-- 4 · Done -->
      <div v-else class="flex flex-col items-center gap-4 text-center" role="status">
        <AppIcon :path="mdiCheckCircle" :size="52" class="text-primary-deep" />
      </div>

      <NuxtLink :to="localePath('/login')" class="text-center text-meta font-bold text-primary-deep hover:underline">
        {{ t("auth.forgot.back_to_login") }}
      </NuxtLink>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { mdiCheckCircle } from "@mdi/js";

definePageMeta({ layout: "auth" });

const { t } = useI18n();
const localePath = useLocalePath();
const reset = usePasswordReset();

useHead({ title: () => `${t("auth.forgot.request.title")} | ${t("brand")}` });

const primaryBtn =
  "w-full rounded-xl bg-primary-fill py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill disabled:cursor-not-allowed disabled:opacity-60";

type Step = "request" | "code" | "reset" | "done";
const step = ref<Step>("request");
const pending = ref(false);
const formError = ref<string | null>(null);
const form = reactive({ email: "", code: "", password: "", confirm: "" });
const errors = reactive<{ email?: string; code?: string; password?: string; confirm?: string }>({});
/** The generic "if this email is registered, a code is on its way" line. */
const notice = ref<string | null>(null);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const email = computed(() => form.email.trim());

// The code / new-password steps survive a reload ({ email, step, sentAt } in
// sessionStorage). Both expire after 15 minutes: the code's lifetime, then the
// reset window that a verified code opens.
const pendingCode = usePendingCodeStep<"code" | "reset">("forgot-password");
onMounted(() => {
  const saved = pendingCode.load();
  if (!saved) return;
  form.email = saved.email;
  step.value = saved.step;
  notice.value = t("auth.forgot.sent_generic");
});

/** "تعديل البريد": back to the email field, forgetting the pending code. */
function editEmail() {
  pendingCode.clear();
  formError.value = null;
  errors.code = undefined;
  form.code = "";
  step.value = "request";
}

/** Map an API failure onto the form: throttling, a bad code, field errors, or a generic message. */
function handleError(err: unknown) {
  const throttled = rateLimitMessage(err, t);
  if (throttled) {
    formError.value = throttled;
    return;
  }
  if (err instanceof ResetCodeInvalidError) {
    // Wrong / expired / used code, or the 15-minute reset window has closed:
    // either way the user needs a (new) code.
    errors.code = t("auth.otp.err_code");
    if (step.value === "reset") {
      form.code = "";
      step.value = "code";
      pendingCode.save(email.value, "code");
    }
    return;
  }
  const { message, fields, status } = parseAuthError(err);
  errors.email = fields.email ?? errors.email;
  errors.code = fields.pin_code ?? errors.code;
  errors.password = fields.new_password ?? fields.password ?? errors.password;
  errors.confirm = fields.new_password_confirmation ?? errors.confirm;
  if (errors.email || errors.code || errors.password || errors.confirm) return;
  formError.value = status >= 500 || !status ? t("auth.err_generic") : (message ?? t("auth.err_generic"));
}

async function run(fn: () => Promise<void>) {
  formError.value = null;
  pending.value = true;
  try {
    await fn();
  } catch (err) {
    handleError(err);
  } finally {
    pending.value = false;
  }
}

function onRequest() {
  errors.email = EMAIL_RE.test(email.value) ? undefined : t("auth.login.err_email");
  if (errors.email) return;
  return run(async () => {
    notice.value = (await reset.requestCode(email.value)) || t("auth.forgot.sent_generic");
    form.code = "";
    errors.code = undefined;
    step.value = "code";
    pendingCode.save(email.value, "code");
  });
}

function onResend() {
  errors.code = undefined;
  return run(async () => {
    notice.value = (await reset.requestCode(email.value)) || t("auth.forgot.sent_generic");
    pendingCode.save(email.value, "code");
  });
}

function onVerify() {
  if (form.code.length < 4 || pending.value) return;
  errors.code = undefined;
  return run(async () => {
    await reset.verifyCode(email.value, form.code);
    step.value = "reset";
    pendingCode.save(email.value, "reset");
  });
}

function onReset() {
  errors.password = form.password.length >= 8 ? undefined : t("auth.forgot.reset.password_hint");
  errors.confirm = form.confirm === form.password ? undefined : t("auth.forgot.reset.mismatch");
  if (errors.password || errors.confirm) return;
  return run(async () => {
    await reset.resetPassword({
      email: email.value,
      password: form.password,
      passwordConfirmation: form.confirm,
    });
    pendingCode.clear();
    step.value = "done";
  });
}
</script>
