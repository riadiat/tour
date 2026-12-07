<template>
  <AuthShell variant="visitor" :back-to="localePath('/')">
    <div class="flex flex-col gap-5">
      <!-- Booking summary -->
      <div class="flex items-center justify-between gap-3 rounded-xl border border-primary/20 bg-[#f0fbfa] px-4 py-3">
        <span class="text-sm font-bold text-primary-deep" dir="ltr">{{ t("auth.visitor.summary_price") }}</span>
        <div class="min-w-0 text-start">
          <p class="truncate text-sm font-bold text-[#101828]">{{ t("auth.visitor.summary_title") }}</p>
          <p class="truncate text-xs text-[#6a7282]">
            {{ t("auth.visitor.summary_date") }} · {{ t("auth.visitor.summary_pax") }}
          </p>
        </div>
      </div>

      <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-[13px] font-semibold text-danger" role="alert">
        {{ formError }}
      </p>

      <!-- ── Phone OTP ─────────────────────────────────────────────── -->
      <div v-if="phase === 'otp'" class="flex flex-col items-center gap-5 text-center">
        <div class="flex flex-col gap-1">
          <h1 class="text-[26px] font-bold text-[#101828] sm:text-[28px]">{{ t("auth.otp.title") }}</h1>
          <p class="text-sm text-[#6a7282]">{{ t("auth.otp.subtitle") }}</p>
          <p class="mt-1 flex items-center justify-center gap-2 text-sm font-semibold text-[#101828]">
            <span dir="ltr">+966 {{ form.phone }}</span>
            <button type="button" class="font-semibold text-accent underline" @click="phase = 'form'">
              {{ t("auth.otp.edit") }}
            </button>
          </p>
        </div>

        <AuthField :label="t('auth.otp.label')" class="w-full items-center">
          <AuthOtp v-model="form.otp" @complete="verifyOtp" />
        </AuthField>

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

      <!-- ── Phone + name ──────────────────────────────────────────── -->
      <template v-else>
        <div class="flex flex-col gap-1 text-center">
          <h1 class="text-[26px] font-bold text-[#101828] sm:text-[28px]">{{ t("auth.visitor.title") }}</h1>
          <p class="text-sm text-[#6a7282]">{{ t("auth.visitor.subtitle") }}</p>
        </div>

        <form class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
          <AuthField :label="t('auth.visitor.phone')" :error="errors.phone">
            <template #default="{ id, invalid }">
              <AuthInput
                :id="id"
                v-model="form.phone"
                type="tel"
                :placeholder="t('auth.visitor.phone_ph')"
                :invalid="invalid"
              >
                <template #prefix>
                  <span class="flex items-center gap-1" dir="ltr">🇸🇦 +966</span>
                </template>
              </AuthInput>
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
            :disabled="pending"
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

const phase = ref<"form" | "otp">("form");
const pending = ref(false);
const formError = ref<string | null>(null);
const form = reactive({ phone: "", name: "", otp: "" });
const errors = reactive<{ phone?: string; name?: string }>({});

const sso = [
  { key: "apple", label: "Apple", icon: mdiApple, glyph: "" },
  { key: "google", label: "Google", icon: null, glyph: "G" },
  { key: "nafath", label: "نفاذ", icon: null, glyph: "🇸🇦" },
] as const;

const notes = computed(() => (tm("auth.visitor.notes") as unknown[]).map((m) => rt(m as never)));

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

const digits = computed(() => form.phone.replace(/\D/g, ""));

async function onSubmit() {
  formError.value = null;
  errors.phone = digits.value.length >= 9 ? undefined : t("auth.required");
  errors.name = form.name.trim() ? undefined : t("auth.required");
  if (errors.phone || errors.name) return;

  // NOTE: the phone-only visitor signup in this design has no matching backend
  // endpoint yet. `user/auth/register` requires the full provider field set
  // (password, user_type, user_subscription_id, iban, bank_id — verified against
  // the live API), and no "send phone code" endpoint is documented. Once the
  // correct request-code endpoint is confirmed, call it here before advancing.
  // The OTP step below is correct: `verify-code-phone` ({ phone, pin_code_phone })
  // returns the bearer token.
  phase.value = "otp";
  if (import.meta.client) startOtpTimer();
}

async function verifyOtp() {
  if (form.otp.length < 4 || pending.value) return;
  formError.value = null;
  pending.value = true;
  try {
    const data = await authApi.verifyCodePhone({
      phone: digits.value,
      pin_code_phone: form.otp,
    });
    const { token, user } = authApi.normalizeSession(data);
    if (!token) {
      formError.value = t("auth.otp.err_code");
      form.otp = "";
      return;
    }
    setToken(token);
    if (user) setUser(user);
    await navigateTo(localePath("/"));
  } catch (e) {
    const { message } = parseAuthError(e);
    formError.value = message ?? t("auth.otp.err_code");
  } finally {
    pending.value = false;
  }
}

async function resend() {
  startOtpTimer();
  try {
    await authApi.resendCode({ phone: digits.value, phone_code: "+966" });
  } catch {
    // Non-critical: the countdown already restarted.
  }
}
</script>
