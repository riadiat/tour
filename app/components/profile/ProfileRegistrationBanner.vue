<template>
  <!-- A guide application that was started but not finished (steps 1–2 done,
       step 3 missing) or is waiting for review. Nothing for everyone else. -->
  <section
    v-if="banner"
    class="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border p-5 sm:p-6"
    :class="banner.kind === 'incomplete' ? 'border-accent/30 bg-accent/5' : 'border-primary/20 bg-primary/5'"
    role="status"
  >
    <div class="flex flex-col gap-1 text-start">
      <h2 class="text-lg font-bold text-primary-darkest">{{ banner.title }}</h2>
      <p class="text-sm text-fg-muted">{{ banner.body }}</p>
    </div>
    <NuxtLink
      :to="localePath('/register/guide')"
      class="shrink-0 rounded-xl px-5 py-2.5 text-sm font-bold transition"
      :class="banner.kind === 'incomplete' ? 'bg-accent text-white hover:brightness-105' : 'border border-primary text-primary-deep hover:bg-primary/10'"
    >
      {{ banner.cta }}
    </NuxtLink>
  </section>
</template>

<script setup lang="ts">
import type { RegistrationState } from "~/types";

/**
 * GET guide-registration → `{ started, status, current_step }`.
 * - started, step `profile` / `verification`  → "complete your guide application"
 * - step `status`, status `pending`           → "your application is under review"
 * Approved guides have the dashboard; accounts that never started see nothing.
 */
const { t } = useI18n();
const localePath = useLocalePath();
const authApi = useAuthApi();
const { user, isAuthenticated } = useAuth();

const { data: state } = useAsyncData<RegistrationState | null>(
  "profile-guide-registration",
  async () => {
    if (!isAuthenticated.value) return null;
    try {
      return await authApi.guideStatus();
    } catch {
      return null;
    }
  },
  { default: () => null }
);

const banner = computed(() => {
  const s = state.value;
  if (!s?.started || user.value?.type === "guide" || user.value?.type === "company") return null;
  const status = s.status?.value;
  if (status === "approved") return null;
  if (s.current_step === "profile" || s.current_step === "verification") {
    return {
      kind: "incomplete" as const,
      title: t("profile.guide_reg.incomplete_title"),
      body: t(s.current_step === "verification" ? "profile.guide_reg.incomplete_body_docs" : "profile.guide_reg.incomplete_body_profile"),
      cta: t("profile.guide_reg.continue"),
    };
  }
  if (status === "pending") {
    return {
      kind: "review" as const,
      title: t("profile.guide_reg.review_title"),
      body: t("profile.guide_reg.review_body"),
      cta: t("profile.guide_reg.view_status"),
    };
  }
  return null;
});
</script>
