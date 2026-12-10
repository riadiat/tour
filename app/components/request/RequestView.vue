<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-8 px-4 py-8 md:px-8 md:py-12">
      <!-- Breadcrumb: home leads on the start edge (right in RTL). -->
      <nav class="flex items-center gap-1.5 text-sm text-fg-muted" :aria-label="t('request.breadcrumb')">
        <NuxtLink :to="localePath('/')" class="transition hover:text-fg">
          {{ t("nav.home") }}
        </NuxtLink>
        <span class="text-fg-muted">›</span>
        <span class="font-semibold text-fg">{{ t("request.breadcrumb") }}</span>
      </nav>

      <RequestHero />
      <RequestStepper />

      <!-- Sent: the request number, when offers arrive, and where to follow it. -->
      <section
        v-if="status.result"
        class="flex flex-col items-start gap-4 rounded-card bg-surface p-6 text-start shadow-card ring-1 ring-black/5 md:p-8"
        role="status"
      >
        <h2 class="text-xl font-bold text-fg sm:text-2xl">{{ t("request.success.title") }}</h2>
        <p class="text-base leading-relaxed text-fg">
          {{ t("request.success.body", { reference: status.result.reference || "—" }) }}
        </p>
        <p v-if="deadlineLabel" class="text-sm text-fg-muted">
          {{ t("request.success.deadline", { date: deadlineLabel }) }}
        </p>
        <div class="flex flex-wrap gap-3">
          <NuxtLink
            :to="localePath('/profile')"
            class="rounded-control bg-primary-fill px-6 py-3 text-sm font-bold text-white transition hover:bg-primary-fill-hover"
          >
            {{ t("request.success.to_profile") }}
          </NuxtLink>
          <button
            type="button"
            class="rounded-control border border-border px-6 py-3 text-sm font-bold text-fg transition hover:border-primary/40"
            @click="reset"
          >
            {{ t("request.success.another") }}
          </button>
        </div>
      </section>

      <!-- Form (main, start/right in RTL) alongside the live summary (end/left,
           sticky on large screens). Stacks on mobile: form, then summary. -->
      <div v-else class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div class="flex min-w-0 flex-1 flex-col gap-4">
          <p
            v-if="optionsFailed"
            class="rounded-surface bg-danger/10 px-4 py-3 text-sm font-semibold text-danger-deep"
            role="alert"
          >
            {{ t("request.errors.options") }}
          </p>
          <RequestForm />
        </div>

        <aside class="w-full lg:sticky lg:top-24 lg:w-[360px] lg:shrink-0">
          <RequestSummary />
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Composition point for the "Request your trip" page. All state lives in
// useTripRequest() (shared via useState), so this view only wires the sections
// and the summary together.
const { t, locale } = useI18n();
const localePath = useLocalePath();
const { user } = useAuth();
const route = useRoute();
const { form, status, optionsFailed, validateField, validateAll, restoreDraft, prefillFromPlan, prefillContact, reset } =
  useTripRequest();

// Arriving from /plan: start from the visitor's planner choices (SSR included,
// so the form paints filled) instead of retyping them.
prefillFromPlan(route.query);

const deadlineLabel = computed(() => {
  const d = status.value.result?.deadline;
  return d ? formatDisplayDate(d, locale.value, { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }) : "";
});

// Re-validate as the visitor edits: every rule after a submit attempt; before
// that only the budget range, which is checked live.
watch(
  form,
  () => {
    if (status.value.attempted) validateAll();
    else validateField("budgetTo");
  },
  { deep: true }
);

// Signing in on the way (or later) fills the contact details left empty.
watch(user, prefillContact);

onMounted(() => {
  // Back from the login detour (or a reload): bring the saved draft back —
  // unless this visit is the /plan hand-off, which is the fresher request.
  if (route.query.from !== "plan") restoreDraft();
  prefillContact();
});
// A sent request is done: coming back to /request starts a fresh one.
onBeforeUnmount(() => {
  if (status.value.result) reset();
});
</script>
