<template>
  <AuthShell variant="login" :back-to="localePath('/login')">
    <div class="flex flex-col items-center gap-4 py-6 text-center" role="status" aria-live="polite">
      <template v-if="!error">
        <AppSpinner class="text-primary-deep" />
        <p class="text-sm font-semibold text-ink">{{ t("auth.nafath.completing") }}</p>
      </template>
      <template v-else>
        <h1 class="text-xl font-bold text-ink">{{ t("auth.nafath.failed_title") }}</h1>
        <p class="text-sm text-ink-muted">{{ error }}</p>
        <NuxtLink
          :to="localePath('/login')"
          class="flex w-full items-center justify-center rounded-xl bg-primary-fill py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover"
        >
          {{ t("auth.nafath.back_to_login") }}
        </NuxtLink>
      </template>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
/**
 * Nafath sends the user back here with `?code=` (or `?error=nafath_failed`).
 * The code is exchanged for a session (useNafath().complete) and the user
 * goes on to the page they started from. This URL must be registered on the
 * backend as the Jawlat return page (backend reply 2026-12-09 §5.2).
 */
definePageMeta({ layout: "auth" });

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const nafath = useNafath();
const { user } = useAuth();

useHead({ title: () => `${t("auth.login.m_nafath_t")} | ${t("brand")}` });

const error = ref<string | null>(null);

onMounted(async () => {
  const code = typeof route.query.code === "string" ? route.query.code : "";
  if (route.query.error || !code) {
    nafath.forget();
    error.value = t("auth.nafath.failed");
    return;
  }
  try {
    const { redirect } = await nafath.complete(code);
    // No `?redirect=` on the login page: the account's own home (guide → /guide).
    await navigateTo(redirect || localePath(signInHome(user.value?.type)), { replace: true });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "";
    error.value =
      reason === "nafath_expired"
        ? t("auth.nafath.expired")
        : (rateLimitMessage(err, t) ?? parseAuthError(err).message ?? t("auth.nafath.failed"));
  }
});
</script>
