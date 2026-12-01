<template>
  <AuthShell variant="login" :back-to="localePath('/')">
    <div class="flex flex-col gap-5">
      <!-- Heading -->
      <div class="flex flex-col items-center gap-1.5 text-center">
        <h1 class="text-[28px] font-bold text-[#101828] sm:text-[30px]">{{ t("auth.login.title") }}</h1>
        <p class="text-sm text-[#6a7282]">{{ t("auth.login.subtitle") }}</p>
      </div>

      <!-- Sign-in method shortcuts -->
      <div class="flex flex-col gap-3">
        <button
          v-for="m in methods"
          :key="m.key"
          type="button"
          class="flex w-full items-center justify-between rounded-xl px-4 py-3 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          :class="m.primary
            ? 'bg-[#0b3b38] text-white hover:bg-[#0d4a46]'
            : 'border border-[#d0d5dd] bg-white hover:border-primary/60'"
        >
          <span class="flex items-center gap-2.5">
            <span class="text-lg leading-none">{{ m.emoji }}</span>
            <span class="flex flex-col items-start text-start">
              <span class="text-[15px] font-bold" :class="m.primary ? 'text-white' : 'text-[#101828]'">
                {{ t(m.title) }}
              </span>
              <span class="text-xs" :class="m.primary ? 'text-white/80' : 'text-[#6a7282]'">
                {{ t(m.sub) }}
              </span>
            </span>
          </span>
          <AppIcon
            :path="mdiChevronLeft"
            :size="18"
            class="shrink-0 ltr:-scale-x-100"
            :class="m.primary ? 'text-white/80' : 'text-[#98a2b3]'"
          />
        </button>
      </div>

      <!-- Divider -->
      <div class="flex items-center gap-2.5">
        <span class="h-px flex-1 bg-[#eaecf0]" />
        <span class="text-xs text-[#98a2b3]">{{ t("auth.login.or_email") }}</span>
        <span class="h-px flex-1 bg-[#eaecf0]" />
      </div>

      <!-- Email + password -->
      <form class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
        <p v-if="formError" class="rounded-xl bg-danger/10 px-4 py-3 text-[13px] font-semibold text-danger" role="alert">
          {{ formError }}
        </p>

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

        <AuthField :label="t('auth.login.password')" :error="errors.password">
          <template #default="{ id, invalid }">
            <AuthInput
              :id="id"
              v-model="form.password"
              type="password"
              placeholder="••••••••"
              autocomplete="current-password"
              :invalid="invalid"
            />
          </template>
        </AuthField>

        <div class="flex items-center justify-between">
          <label class="flex cursor-pointer items-center gap-2 text-[13px] text-[#344054]">
            <input v-model="form.remember" type="checkbox" class="peer sr-only" />
            <span
              class="flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border border-[#d0d5dd] text-white transition peer-checked:border-primary peer-checked:bg-primary"
            >
              <AppIcon v-show="form.remember" :path="mdiCheck" :size="12" />
            </span>
            {{ t("auth.login.remember") }}
          </label>
          <NuxtLink :to="localePath('/login')" class="text-[13px] font-semibold text-primary hover:underline">
            {{ t("auth.login.forgot") }}
          </NuxtLink>
        </div>

        <button
          type="submit"
          class="w-full rounded-xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-60"
          :disabled="pending"
        >
          {{ pending ? "…" : t("auth.login.submit") }}
        </button>

        <p class="flex items-center justify-center gap-1.5 text-[13px]">
          <NuxtLink :to="localePath('/register')" class="font-bold text-primary hover:underline">
            {{ t("auth.login.signup_now") }}
          </NuxtLink>
          <span class="text-[#6a7282]">{{ t("auth.login.no_account") }}</span>
        </p>
      </form>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiCheck } from "@mdi/js";

definePageMeta({ layout: "auth" });

const { t } = useI18n();
const localePath = useLocalePath();
const { setToken, setUser } = useAuth();
const authApi = useAuthApi();

useHead({ title: () => `${t("auth.login.title")} | ${t("brand")}` });

const methods = [
  { key: "nafath", title: "auth.login.m_nafath_t", sub: "auth.login.m_nafath_s", emoji: "🇸🇦", primary: true },
  { key: "otp", title: "auth.login.m_otp_t", sub: "auth.login.m_otp_s", emoji: "📱", primary: false },
  { key: "riadiat", title: "auth.login.m_riadiat_t", sub: "auth.login.m_riadiat_s", emoji: "✦", primary: false },
] as const;

const form = reactive({ email: "", password: "", remember: true });
const errors = reactive<{ email?: string; password?: string }>({});
const pending = ref(false);
const formError = ref<string | null>(null);

async function onSubmit() {
  formError.value = null;
  errors.email = /.+@.+\..+/.test(form.email) ? undefined : t("auth.login.err_email");
  errors.password = form.password ? undefined : t("auth.login.err_password");
  if (errors.email || errors.password) return;

  pending.value = true;
  try {
    const data = await authApi.login({ email: form.email, password: form.password });
    const { token, user } = authApi.normalizeSession(data);
    if (!token) {
      formError.value = t("auth.err_generic");
      return;
    }
    setToken(token);
    setUser(user);
    await navigateTo(localePath("/"));
  } catch (err) {
    const { message, fields } = parseAuthError(err);
    errors.email = fields.email ?? errors.email;
    errors.password = fields.password ?? errors.password;
    formError.value = message ?? t("auth.err_credentials");
  } finally {
    pending.value = false;
  }
}
</script>
