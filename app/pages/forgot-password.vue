<template>
  <AuthShell variant="login" :back-to="localePath('/login')">
    <div class="flex flex-col gap-5">
      <div class="flex flex-col items-center gap-1.5 text-center">
        <h1 class="text-[26px] font-bold text-[#101828] sm:text-[28px]">{{ t(`auth.forgot.${step}.title`) }}</h1>
        <p class="text-sm text-[#6a7282]">
          {{ t(`auth.forgot.${step}.subtitle`) }}
          <span v-if="step === 'code'" dir="ltr" class="font-semibold text-[#101828]">{{ email }}</span>
        </p>
      </div>

      <!-- The reset endpoints don't exist yet (see usePasswordReset). Say so
           plainly instead of letting the form fail. -->
      <p
        v-if="!reset.available"
        class="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-[13px] font-semibold text-[#101828]"
        role="status"
      >
        {{ t("auth.forgot.unavailable") }}
      </p>

      <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-[13px] font-semibold text-danger" role="alert">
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
        <button type="submit" :class="primaryBtn" :disabled="pending || !reset.available">
          {{ pending ? "…" : t("auth.forgot.request.submit") }}
        </button>
      </form>

      <!-- 2 · Code -->
      <div v-else-if="step === 'code'" class="flex flex-col items-center gap-5 text-center">
        <AuthField :label="t('auth.otp.label')" :error="errors.code" class="w-full items-center">
          <AuthOtp v-model="form.code" @complete="onVerify" />
        </AuthField>
        <p class="text-xs text-[#6a7282]">
          <button type="button" class="font-semibold text-primary hover:underline" :disabled="pending" @click="onResend">
            {{ t("auth.otp.resend") }}
          </button>
          ·
          <button type="button" class="font-semibold text-accent underline" @click="step = 'request'">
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
        <AppIcon :path="mdiCheckCircle" :size="52" class="text-primary" />
      </div>

      <NuxtLink :to="localePath('/login')" class="text-center text-[13px] font-bold text-primary hover:underline">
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
  "w-full rounded-xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-60";

type Step = "request" | "code" | "reset" | "done";
const step = ref<Step>("request");
const pending = ref(false);
const formError = ref<string | null>(null);
const form = reactive({ email: "", code: "", password: "", confirm: "" });
const errors = reactive<{ email?: string; code?: string; password?: string; confirm?: string }>({});
let resetToken = "";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const email = computed(() => form.email.trim());

/** Map an API failure onto the form: field errors, expired code, or a generic message. */
function handleError(err: unknown) {
  if (err instanceof PasswordResetUnavailableError) {
    formError.value = t("auth.forgot.unavailable");
    return;
  }
  const { message, reason, fields, status } = parseAuthError(err);
  if (reason === "code_expired") {
    errors.code = t("auth.forgot.code_expired");
    return;
  }
  if (reason === "invalid_code") {
    errors.code = t("auth.otp.err_code");
    return;
  }
  errors.email = fields.email ?? errors.email;
  errors.password = fields.password ?? errors.password;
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
    await reset.requestCode(email.value);
    form.code = "";
    step.value = "code";
  });
}

function onResend() {
  errors.code = undefined;
  return run(() => reset.requestCode(email.value));
}

function onVerify() {
  if (form.code.length < 4 || pending.value) return;
  errors.code = undefined;
  return run(async () => {
    resetToken = await reset.verifyCode(email.value, form.code);
    step.value = "reset";
  });
}

function onReset() {
  errors.password = form.password.length >= 8 ? undefined : t("auth.forgot.reset.password_hint");
  errors.confirm = form.confirm === form.password ? undefined : t("auth.forgot.reset.mismatch");
  if (errors.password || errors.confirm) return;
  return run(async () => {
    await reset.resetPassword({
      email: email.value,
      resetToken,
      password: form.password,
      passwordConfirmation: form.confirm,
    });
    step.value = "done";
  });
}
</script>
