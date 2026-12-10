<template>
  <!-- A company application waiting for review (or rejected): request number,
       status and the way to its timeline / to fix and resubmit it. -->
  <section
    v-if="company"
    class="flex flex-wrap items-center justify-between gap-4 rounded-panel border p-5 sm:p-6"
    :class="company.rejected ? 'border-danger/30 bg-danger/5' : 'border-primary/20 bg-primary/5'"
    role="status"
  >
    <div class="flex min-w-0 flex-col gap-1 text-start">
      <h2 class="text-lg font-bold text-primary-darkest">{{ company.title }}</h2>
      <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
        <span v-if="company.reference">
          {{ t("profile.company_reg.reference") }} <span class="font-semibold text-fg" dir="ltr">{{ company.reference }}</span>
        </span>
        <span v-if="company.status">
          {{ t("profile.company_reg.status") }} <span class="font-semibold text-fg">{{ company.status }}</span>
        </span>
      </p>
      <p v-if="company.reason" class="text-sm text-danger-deep">
        {{ t("profile.company_reg.reason", { reason: company.reason }) }}
      </p>
      <p v-else-if="!company.rejected" class="text-sm text-fg-muted">
        {{ t(company.submitted ? "profile.company_reg.review_body" : "profile.company_reg.incomplete_body") }}
      </p>
    </div>
    <div class="flex shrink-0 flex-wrap gap-2">
      <NuxtLink
        v-if="company.rejected"
        :to="localePath({ path: '/register/company', query: { edit: '1' } })"
        class="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-105"
      >
        {{ t("profile.company_reg.edit") }}
      </NuxtLink>
      <NuxtLink
        :to="localePath('/register/company')"
        class="rounded-xl px-5 py-2.5 text-sm font-bold transition"
        :class="company.submitted ? 'border border-primary-fill text-primary-deep hover:bg-primary-fill/10' : 'bg-primary-fill text-white hover:bg-primary-fill-hover'"
      >
        {{ t(company.submitted ? "profile.company_reg.view_status" : "profile.company_reg.continue") }}
      </NuxtLink>
    </div>
  </section>

  <!-- A guide application that was started but not finished (steps 1–2 done,
       step 3 missing) or is waiting for review. Nothing for everyone else. -->
  <section
    v-else-if="banner"
    class="flex flex-wrap items-center justify-between gap-4 rounded-panel border p-5 sm:p-6"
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
      :class="banner.kind === 'incomplete' ? 'bg-primary-fill text-white hover:bg-primary-fill-hover' : 'border border-primary-fill text-primary-deep hover:bg-primary-fill/10'"
    >
      {{ banner.cta }}
    </NuxtLink>
  </section>
</template>

<script setup lang="ts">
/**
 * GET company-registration → `{ started, request_number, status { value, label },
 * rejection_reason }`: a pending (or rejected) company application. Shown
 * before the guide banner: an account applies as one or the other.
 *
 * GET guide-registration → `{ started, status, current_step }`.
 * - started, step `profile` / `verification`  → "complete your guide application"
 * - step `status`, status `pending`           → "your application is under review"
 * Approved guides have the dashboard; accounts that never started see nothing.
 */
const { t } = useI18n();
const localePath = useLocalePath();
const { user } = useAuth();

const companyRegistration = useCompanyRegistration();
const company = computed(() => {
  const s = companyRegistration.state.value;
  if (!s || !companyRegistration.pending.value) return null;
  const rejected = companyRegistration.rejected.value;
  // Step 3 sent ⇒ `current_step: "status"`; before that it's a draft to finish.
  const submitted = rejected || s.current_step === "status";
  return {
    rejected,
    submitted,
    title: t(
      rejected ? "profile.company_reg.rejected_title" : submitted ? "profile.company_reg.review_title" : "profile.company_reg.incomplete_title"
    ),
    reference: s.request_number ?? "",
    status: s.status?.label ?? "",
    reason: rejected ? (s.rejection_reason ?? "") : "",
  };
});

// Shared with the login redirect and the wizard: no extra request when cached.
const guideRegistration = useGuideRegistration();
const state = guideRegistration.state;
onServerPrefetch(() => guideRegistration.load());
onMounted(() => guideRegistration.load());

const banner = computed(() => {
  const s = state.value;
  // An unfinished guide may already carry `type: "guide"`, so only the
  // application's own status decides (approved ⇒ they have the dashboard).
  if (!s?.started || user.value?.type === "company") return null;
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
